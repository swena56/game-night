"""Sumo Saucers: an original real-time arena game. Everyone pilots a hover saucer on a round platform
floating in space. Steer with a virtual stick (momentum carries you), and 💨 dash for a big shove.
Knock rivals off the edge: the last saucer on the platform wins the round, and the first to the
target number of rounds wins the match.

The rim is lined with glowing bumpers. A bumper bounces a saucer back onto the platform once, then
shatters, so the edge gets more dangerous as the round goes on. The platform also shrinks every
SHRINK_EVERY seconds (with a warning first), and a round that drags on past SQUEEZE_AFTER turns into
sudden death: the bumpers go and the platform keeps shrinking.

Power-up orbs appear on the platform (🪨 heavy, ⚡ shockwave, 🔁 turbo dash, 🛡️ shield), and a saucer
that's been knocked out comes back as a 👻 ghost that drops ☄️ meteors on the ones still floating.

Server-owned physics like Air Hockey: frame(now) (60 fps) integrates the saucers, the stick and dash
arrive through on_input, and positions stream to browsers over the room's fast channel. Hits, shatters,
falls and pickups go out as numbered events ("ev") so browsers can show sparks and play sounds; each event
is repeated for EVENT_KEEP seconds in case a browser misses an update, and browsers skip ones they've seen."""
import math
import time

from .base import Game, GameError

RADIUS = 10.0          # starting platform radius
MIN_RADIUS = 4.5
SHRINK_EVERY, SHRINK_BY = 15.0, 1.1
SHRINK_WARN = 3.0      # the rim glows red this long before it shrinks
SHRINK_RATE = SHRINK_BY / 0.6   # units/s: a shrink eases in over 0.6 s
SQUEEZE_AFTER, SQUEEZE_EVERY = 75.0, 8.0   # sudden death: no bumpers, and a shrink every 8 s…
SQUEEZE_MIN, RING_SQUEEZE_MIN = 3.0, 4.6   # …down to these
SAUCER = 0.85          # saucer radius
ACCEL, MAX_SPEED, DRAG = 16.0, 7.5, 1.1   # units/s², units/s, fraction of speed lost per second
DASH_SPEED, DASH_SECS, DASH_COOL = 15.0, 0.28, 2.0
DASH_MASS = 2.5        # a dashing saucer hits like this many saucers
BOUNCE = 1.15          # saucer-on-saucer restitution (a little extra pop)
BUMPERS = 16           # rim segments
BUMP_REGROW = 12.0     # 🔁 with the regrow option, a shattered bumper returns after this long (#1350)
BUMPER_KICK = 0.75     # how much of a saucer's outward speed a bumper returns
PIT = 2.2              # the 🍩 ring arena: a pit of this radius in the middle
RING_MIN_RADIUS = 5.6  # …so the ring never shrinks thinner than this
FALL_SECS = 1.0        # falling animation before a saucer is out
COUNTDOWN, ROUND_PAUSE = 3.0, 3.0
HIT_EVENT = 4.0        # collisions harder than this impulse are sent as events
EVENT_KEEP = 0.5
# power-ups
POWERS = ("heavy", "shock", "turbo", "shield", "freeze", "anchor", "mirror")
# #2168 more fun
SPIN_R, SPIN_KICK = 1.1, 6.0          # 🌀 the spinning bumper in the middle
GOO_R, GOO_SECS, GOO_DRAG = 1.6, 7.0, 5.0   # 🍯 sticky patches: heavy drag, dashes die out fast
ANCHOR_SECS, ANCHOR_MASS = 0.7, 3.0   # ⚓ a dash becomes a hard stop and a planted stance
LOWG_EVERY, LOWG_WARN, LOWG_SECS = 35.0, 3.0, 6.0   # 🪶 low gravity: floaty steering, bouncier hits
SAFE_R, SAFE_PUSH = 2.8, 6.0          # 🟢 sudden death's moving safe zone; outside it the wind pushes you out
ISLE_X, ISLE_R, BRIDGE_Y, BRIDGE_W = 5.2, 4.0, 2.3, 0.8   # 🌉 twin isles joined by two narrow bridges
BOSS_R, BOSS_MASS = 1.5, 3.2
POINTS_SECS, RESPAWN = 45.0, 1.5      # points / practice rounds
SHAPES = ("disc", "ring", "star", "tri")
FREEZE_SECS = 1.6      # 🧊 the nearest rival can't steer or dash for this long
FREEZE_RANGE = 3.5     # …if they're within this reach (#1349: no freezing someone across the arena)
ORB_FIRST, ORB_EVERY, ORB_MAX, ORB_REACH = 4.0, 7.0, 2, SAUCER + 0.5
POWER_SECS = 5.0
HEAVY_MASS = 2.0       # 🪨 on top of DASH_MASS
TURBO_COOL = 0.6       # 🔁 dash cooldown
SHOCK_R, SHOCK_SPEED = 4.0, 11.0   # ⚡ reach, and the speed it gives a saucer right next to it
BUMP_BEFORE, BUMP_AFTER = 1.0, 0.9    # 🧪 seconds of the last bump kept either side of the hit
# 👻 ghosts
GHOST_SPEED = 9.0
METEOR_COOL, METEOR_DELAY = 4.0, 1.0
METEOR_R, METEOR_SPEED = 3.0, 7.0
BOT = {  # reaction interval (s), aim noise (units), dash willingness
    "easy": (0.35, 1.6, 0.35),
    "normal": (0.15, 0.8, 0.7),
    "hard": (0.06, 0.3, 1.0),
}


class Saucer:
    heavy_until = turbo_until = frozen_until = 0.0   # (class defaults for saucers saved before power-ups)
    shield = False
    r = SAUCER
    anchor = False
    anchor_until = 0.0
    mirror = False
    over_rim = False
    shape = "disc"
    boss = False
    respawn_at = 0.0
    gx = gy = 0.0                     # 👻 ghost cursor, once it's out

    def __init__(self, x, y):
        self.x, self.y, self.vx, self.vy = x, y, 0.0, 0.0
        self.sx = self.sy = 0.0       # stick, each -1..1
        self.dash_until = self.cool_until = 0.0
        self.fall = 0.0               # time it went over the edge (0 = on the platform)
        self.out = False
        self.hit_by, self.hit_at = None, 0.0   # who shoved it last, for the log and the knockout count

    def mass(self, now):
        return ((DASH_MASS if now < self.dash_until else 1.0) * (HEAVY_MASS if now < self.heavy_until else 1.0)
                * (ANCHOR_MASS if now < self.anchor_until else 1.0) * (BOSS_MASS if self.boss else 1.0))

    def powers(self, now):
        return ((1 if now < self.heavy_until else 0) | (2 if now < self.turbo_until else 0) | (4 if self.shield else 0) | (8 if now < self.frozen_until else 0)
                | (16 if self.anchor else 0) | (32 if self.mirror else 0))


class Sumo(Game):
    id = "sumo"
    solo_bots = 3
    # (class defaults for rooms saved before these existed)
    pit = 0.0
    target = None
    kos = None
    events = orbs = meteors = ()
    ev_seq = 0
    orb_at = 0.0
    warned = squeeze = False
    category = "action"
    howto = [
        "Drag anywhere to steer your saucer (it keeps its momentum). Or use WASD / the arrow keys.",
        "Tap, 💨 or Space to dash: a big shove, every 2 seconds.",
        "Knock rivals off the edge. Glowing bumpers on the rim bounce you back once, then shatter.",
        "🍩 The ring arena has a pit in the middle: that's an edge too.",
        "The platform shrinks as the round goes on (the rim glows red first). After 75 s it's sudden death.",
        "Orbs: 🪨 heavy, ⚡ shockwave, 🔁 quick dashes, 🛡️ one save at the edge.",
        "🧪 In practice, ↺ Last bump shows the latest collision again in slow motion: who hit whom, and which way it pushed.",
        "👻 Knocked out? Steer your ghost and tap to drop ☄️ meteors on the others.",
        "🛡️ Comeback: anyone two or more rounds behind the leader starts the round with a free shield.",
        "Last saucer standing wins the round; first to the target wins.",
    ]
    name = "Sumo Saucers"
    icon = "🛸"
    blurb = "Shove rival hover saucers off a shrinking platform in space. Last one floating wins."
    badges = {**Game.badges, "double_ko": ("💥", "Double KO", "Knock two saucers off in one round")}
    min_players = 2
    max_players = 6
    replayable = False
    settings_schema = {
        "target": ("Rounds to win", [(3, "3"), (2, "2"), (5, "5")], 3),
        "bumpers": ("Rim bumpers", [(True, "On"), (False, "Off (sudden death)")], True),
        "arena": ("Arena", [("disc", "🪐 Disc"), ("ring", "🍩 Ring (a pit in the middle)"), ("mix", "🔀 Changes every round"), ("spinner", "🌀 Spinner (a spinning bumper in the middle)"), ("isles", "🌉 Twin isles (two narrow bridges)")], "disc"),
        "powerups": ("Power-up orbs", [(True, "On"), (False, "Off")], True),
        "comeback": ("🛡️ Comeback shield (2+ rounds behind)", [(True, "On"), (False, "Off")], True),
        "ghosts": ("👻 Ghosts (players who are out drop meteors)", [(True, "On"), (False, "Off")], True),
        "mode": ("Play", [("elim", "Last saucer standing"), ("points", "🎯 Points: +3 a ring-out, nobody's out for long"),
                          ("practice", "🧪 Practice: no elimination, learn dash and momentum"), ("boss", "🤝 Co-op: everyone vs a giant bot saucer")], "elim"),
        "teams": ("👥 Teams", [(False, "Off"), (True, "On: two teams share round wins (4 or 6 players)")], False),
        "size": ("Arena size", [("normal", "Normal"), ("gentle", "🌱 Gentle: bigger, slower to shrink")], "normal"),
        "lowgrav": ("🪶 Low-gravity spells", [(False, "Off"), (True, "On: a warned 6 s of floaty play every 35 s")], False),
        "regrow": ("🔁 Bumpers regrow", [(False, "Off"), (True, f"On: a shattered bumper comes back after {BUMP_REGROW:.0f} s (until sudden death)")], False),
    }
    record_defaults = {"mode": "elim", "teams": False, "size": "normal", "lowgrav": False, "regrow": False}   # #2168, #1350

    # -- setup

    def start(self, seated, rng):
        self.rng = rng
        rng.shuffle(seated)
        self.seats = [p.id for p in seated]
        extra = 1 if self.s.get("mode") == "boss" else 0
        self.wins = [0] * (len(seated) + extra)
        self.kos = [0] * (len(seated) + extra)
        self.points = [0] * len(seated)
        self.stats = [{"saves": 0, "shoves": 0, "ko": 0, "falls": 0} for _ in seated]
        self.shapes = ["disc"] * len(seated)
        self.round = 0
        self.room.turn = None
        self.room.deadline = None
        self.bot_next = [0.0] * (len(seated) + 1)
        self.room.add_log(f"🪐 {len(seated)} saucers take the platform. First to {self.s['target']} rounds wins.", "big")
        self.new_round(time.time())

    def upgrade(self):
        """Rooms saved before power-ups and ghosts: give them their own lists."""
        if self.kos is None:
            self.kos = [0] * len(self.seats)
        for k in ("events", "orbs", "meteors"):
            if not isinstance(getattr(self, k), list):
                setattr(self, k, [])
        if self.target is None:
            self.target = self.radius

    def new_round(self, now):
        k = len(self.seats)
        self.round += 1
        self.rko = [0] * (k + 1)  # 💥 knockouts this round
        self.radius = self.target = RADIUS * (1.2 if self.s.get("size") == "gentle" else 1.0)
        self.goo, self.safe, self.lowg_at, self.lowg_until, self.lowg_warned = [], None, 0.0, 0.0, False
        arena = self.s.get("arena", "disc")
        self.pit = PIT if arena == "ring" or (arena == "mix" and self.round % 2 == 0) else 0.0
        self.spinner = arena == "spinner"
        self.isles = arena == "isles"
        self.bumpers = [bool(self.s["bumpers"])] * BUMPERS
        self.bump_down = {}
        offset = self.rng.random() * math.tau
        self.saucers = []
        for i in range(k):
            a = offset + math.tau * i / k
            sc = Saucer(math.cos(a) * self.radius * 0.55, math.sin(a) * self.radius * 0.55)
            if self.isles:   # half on each isle
                sc.x, sc.y = (ISLE_X if i % 2 else -ISLE_X) + math.cos(a) * 1.5, math.sin(a) * 1.5
            sc.shape = getattr(self, "shapes", ["disc"] * k)[i] if i < len(getattr(self, "shapes", [])) else "disc"
            self.saucers.append(sc)
        if self.s.get("mode") == "boss":       # 🤝 the giant bot saucer, last in the list
            b = Saucer(0.0, 0.0)
            b.r, b.boss = BOSS_R, True
            self.saucers.append(b)
        for i, pid in enumerate(self.seats):
            p = self.room.players.get(pid)
            if not p or p.eliminated:
                self.saucers[i].out = True
        if self.s.get("comeback", True) and self.s.get("mode", "elim") == "elim":
            top = max(self.wins)
            shielded = []
            for i, sc in enumerate(self.saucers[:k]):
                if not sc.out and top - self.wins[i] >= 2:
                    sc.shield = True
                    shielded.append(self.room.players[self.seats[i]].name)
            if shielded:   # #2059 one callout for everyone who gets one
                self.moment(f"🛡️ {' & '.join(shielded)} start{'s' if len(shielded) == 1 else ''} with a comeback shield", "cool", "good")
        self.orbs, self.meteors = [], []
        self.finish_bump()      # the last bump of a round stays there to look at in the next
        self.tape = []
        if not isinstance(self.events, list):
            self.events = []
        self.warned = self.squeeze = False
        self.stage = "countdown"
        self.next_at = now + COUNTDOWN
        self.started = None
        self.last_frame = now
        self.frames = 0
        self.room.add_log(f"🪐 Round {self.round} — get ready!")

    def seat(self, p):
        return self.seats.index(p.id) if p.id in self.seats else None

    def event(self, now, *e):
        self.ev_seq += 1
        self.events.append((self.ev_seq, now, e))

    # -- input

    def act(self, p, a):
        raise GameError("Steer by dragging, and tap to dash.")

    def on_input(self, p, a):
        i = self.seat(p)
        if i is None or p.eliminated:
            raise GameError("You're watching this game.")
        s = self.saucers[i]
        sx, sy = a.get("sx"), a.get("sy")
        if sx is not None or sy is not None:
            if not all(isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v) for v in (sx, sy)):
                raise GameError("Bad stick.")
            m = math.hypot(sx, sy)
            if m > 1:
                sx, sy = sx / m, sy / m
            s.sx, s.sy = sx, sy
        if a.get("shape") in SHAPES:          # #2168.14 a cosmetic silhouette
            s.shape = a["shape"]
            self.shapes[i] = a["shape"]
        if a.get("dash") is True:
            self.dash(i, time.time())

    def dash(self, i, now):
        s = self.saucers[i]
        if self.stage != "play":
            return
        if now < s.cool_until:
            if not s.out and not s.fall and now - getattr(s, "deny_at", 0.0) >= 0.35:
                s.deny_at = now
                self.event(now, "C", i, 1 if now < s.frozen_until else 0)
            return
        if s.out:  # 👻 a ghost drops a meteor where its cursor is
            floating = [q for q in self.saucers if not q.out and not q.fall and not getattr(q, "boss", False)]
            if self.squeeze and len(floating) <= 2:   # #1348 a sudden-death duel is left to the two of them
                return
            if self.s.get("ghosts", True) and self.room.players.get(self.seats[i]):
                self.upgrade()
                self.meteors.append([s.gx, s.gy, now + METEOR_DELAY, i])
                s.cool_until = now + METEOR_COOL
                self.event(now, "T", i, round(s.gx, 2), round(s.gy, 2))   # #2076 a launch the targets can hear
            return
        if s.fall or now < s.frozen_until:
            if not s.fall and not s.out and now - getattr(s, "deny_at", 0.0) >= 0.35:
                s.deny_at = now
                self.event(now, "C", i, 1)
            return
        if s.anchor:      # ⚓ the dash becomes a hard stop
            s.anchor = False
            s.vx *= 0.1
            s.vy *= 0.1
            s.anchor_until = now + ANCHOR_SECS
            s.cool_until = now + DASH_COOL
            self.event(now, "a", i)
            return
        dx, dy = s.sx, s.sy
        if math.hypot(dx, dy) < 0.2:  # no stick: dash the way you're drifting, or toward nearest rival / center (#1344)
            dx, dy = s.vx, s.vy
        m = math.hypot(dx, dy)
        if m < 1e-6:
            foes = [o for j, o in enumerate(self.saucers) if j != i and not o.out and not o.fall]
            if foes:
                t = min(foes, key=lambda o: math.hypot(o.x - s.x, o.y - s.y))
                dx, dy = t.x - s.x, t.y - s.y
            else:
                dx, dy = (-s.x, -s.y) if math.hypot(s.x, s.y) > 1e-6 else (0.0, -1.0)
            m = math.hypot(dx, dy)
        if m < 1e-6:
            return
        s.vx, s.vy = dx / m * DASH_SPEED, dy / m * DASH_SPEED
        s.dash_until = now + DASH_SECS
        s.cool_until = now + (TURBO_COOL if now < s.turbo_until else DASH_COOL)
        self.event(now, "d", i)

    # -- simulation

    def frame(self, now):
        """Advance to `now`. Returns True when every viewer needs a full view (round changes)."""
        self.upgrade()
        dt = min(0.05, max(0.0, now - self.last_frame))
        self.last_frame = now
        self.frames += 1
        if self.stage == "countdown":
            if now >= self.next_at:
                self.stage = "play"
                self.started = self.shrunk_at = now
                self.orb_at = now + ORB_FIRST
                return True
            if self.frames % 6 == 0:
                self.broadcast(now)
            return False
        if self.stage == "over":
            if now >= self.next_at:
                self.new_round(now)
                return True
            return False
        for i, pid in enumerate(self.seats):
            p = self.room.players.get(pid)
            if p and p.bot and not p.eliminated and (not self.saucers[i].out or self.s.get("ghosts", True)):
                self.bot_think(i, p.bot, now)
        if len(self.saucers) > len(self.seats) and not self.saucers[-1].out:
            self.bot_think(len(self.saucers) - 1, "hard", now)
        self.extras(now)
        if self.s.get("mode") in ("points", "practice") and now - self.started >= POINTS_SECS:
            self.end_timed_round(now)
            return True
        self.shrink(now, dt)
        if self.s.get("powerups", True) and now >= self.orb_at:
            self.spawn_orb(now)
        h = dt / 3
        for _ in range(3):
            self.integrate(h, now)
            self.collide(now)
            self.edges(now)
        self.pickups(now)
        self.land_meteors(now)
        changed = self.check_falls(now)
        if self.frames % 2 == 0:
            self.record_bump(now)
        if self.frames % 2 == 0 or changed:
            self.broadcast(now)
        return changed

    def extras(self, now):
        """#2168: sticky patches come and go, low gravity is announced then lasts a few seconds, and in sudden death
        a safe zone wanders round the platform."""
        self.goo = [g for g in getattr(self, "goo", []) if g[2] > now]
        if self.s.get("regrow") and not self.squeeze and self.s.get("bumpers", True):   # 🔁 #1350
            for seg, t in list(getattr(self, "bump_down", {}).items()):
                if now - t >= BUMP_REGROW:
                    del self.bump_down[seg]
                    if not self.bumpers[seg]:
                        self.bumpers[seg] = True
                        self.event(now, "B", seg)
        if self.s.get("powerups", True) and len(self.goo) < 1 and self.rng.random() < 0.004:
            for _ in range(8):
                r_ = self.rng.uniform(0, max(1.0, self.target - 2.5))
                a = self.rng.random() * math.tau
                x, y = r_ * math.cos(a), r_ * math.sin(a)
                if self.on_floor(x, y):
                    self.goo.append([round(x, 2), round(y, 2), now + GOO_SECS])
                    self.event(now, "g")
                    break
        if self.s.get("lowgrav"):
            if not self.lowg_at:
                self.lowg_at = self.started + LOWG_EVERY
            if not self.lowg_warned and now >= self.lowg_at - LOWG_WARN:
                self.lowg_warned = True
                self.event(now, "l")
            if now >= self.lowg_at:
                self.lowg_until = now + LOWG_SECS
                self.lowg_at = now + LOWG_EVERY
                self.lowg_warned = False
                self.event(now, "L")
        if self.squeeze:
            a = (now - self.started) * 0.35
            self.safe = [round(math.cos(a) * self.radius * 0.45, 2), round(math.sin(a) * self.radius * 0.45, 2), SAFE_R]
        else:
            self.safe = None

    def lowg(self, now):
        return now < getattr(self, "lowg_until", 0.0)

    def on_floor(self, x, y):
        """Is (x, y) on solid deck? (The disc and ring arenas use radii; the twin isles are two discs and two bridges.)"""
        if getattr(self, "isles", False):
            k = self.radius / RADIUS
            if math.hypot(x - ISLE_X, y) < ISLE_R * k or math.hypot(x + ISLE_X, y) < ISLE_R * k:
                return True
            return abs(x) < ISLE_X and any(abs(y - by) < BRIDGE_W / 2 for by in (BRIDGE_Y, -BRIDGE_Y))
        d = math.hypot(x, y)
        return d <= self.radius and (not self.pit or d >= self.pit)

    def end_timed_round(self, now):
        """🎯 points / 🧪 practice: the round ends on the clock."""
        r = self.room
        if self.s.get("mode") == "points":
            best = max(self.points)
            tops = [i for i, v in enumerate(self.points) if v == best]
            if len(tops) == 1 and best > 0:
                self.wins[tops[0]] += 1
                pl = r.players.get(self.seats[tops[0]])
                r.add_log(f"🎯 {pl.name if pl else '?'} takes round {self.round} on points ({best}).", "big")
                if self.wins[tops[0]] >= self.s["target"]:
                    self.stage = "done"
                    return self.finish_match(pl)
        if self.s.get("mode") == "practice" and self.round >= 2:
            self.stage = "done"
            return r.finish(None, "🧪 Practice over. " + self.recap())
        self.points = [0] * len(self.seats)
        self.stage = "over"
        self.next_at = now + ROUND_PAUSE

    def recap(self):
        """#2168.20 saves, shoves and ring-outs."""
        parts = []
        for i, pid in enumerate(self.seats):
            pl = self.room.players.get(pid)
            st = self.stats[i]
            parts.append(f"{pl.name if pl else '?'} 💥{st['ko']} 🤜{st['shoves']} 🛟{st['saves']} 🕳️{st['falls']}")
        return "📊 Ring-outs · shoves · saves · falls: " + " | ".join(parts)

    def finish_match(self, winner, text=None, **kw):
        r = self.room
        r.add_log(self.recap(), "info")
        return r.finish(winner, text or f"🏆 {winner.name if winner else '?'} wins the match!", **kw)

    def floor(self):
        if self.squeeze:
            return RING_SQUEEZE_MIN if self.pit else SQUEEZE_MIN
        return RING_MIN_RADIUS if self.pit else MIN_RADIUS

    def until_shrink(self, now):
        """Seconds to the next shrink, or None when the platform is as small as it gets."""
        if self.stage != "play" or self.target <= self.floor():
            return None
        return max(0.0, (SQUEEZE_EVERY if self.squeeze else SHRINK_EVERY) - (now - self.shrunk_at))

    def shrink(self, now, dt):
        if not self.squeeze and now - self.started >= SQUEEZE_AFTER:
            self.squeeze = True
            self.bumpers = [False] * BUMPERS
            self.shrunk_at = now - (SQUEEZE_EVERY - SHRINK_WARN)   # the next shrink comes after a warning
            self.warned = False
            self.room.add_log("💀 Sudden death! The bumpers are gone and the platform keeps shrinking.", "power")
            self.event(now, "x")
        left = self.until_shrink(now)
        if left is not None:
            if left <= SHRINK_WARN and not self.warned:
                self.warned = True
                self.event(now, "k")
            if left <= 0:
                self.shrunk_at = now
                self.warned = False
                self.target = max(self.floor(), self.target - SHRINK_BY * (0.6 if self.s.get("size") == "gentle" else 1.0))
                self.room.add_log("🌑 The platform shrinks!")
                self.event(now, "r")
                self.orbs = [o for o in self.orbs if self.orb_ok(o[0], o[1])]
        if self.radius > self.target:
            self.radius = max(self.target, self.radius - SHRINK_RATE * dt)

    def integrate(self, h, now):
        for s in self.saucers:
            if s.out:  # 👻 the ghost cursor glides over the arena
                s.gx += s.sx * GHOST_SPEED * h
                s.gy += s.sy * GHOST_SPEED * h
                d = math.hypot(s.gx, s.gy)
                if d > self.radius:
                    s.gx, s.gy = s.gx / d * self.radius, s.gy / d * self.radius
                continue
            if s.fall:  # off the edge: keep drifting, no control
                s.x += s.vx * h
                s.y += s.vy * h
                continue
            dashing = now < s.dash_until
            lowg = self.lowg(now)
            if not dashing and now >= s.frozen_until and now >= s.anchor_until:
                s.vx += s.sx * ACCEL * (0.55 if lowg else 1.0) * h
                s.vy += s.sy * ACCEL * (0.55 if lowg else 1.0) * h
                sp = math.hypot(s.vx, s.vy)
                if sp > MAX_SPEED:  # over the cap (after a dash or a hit): ease back down
                    k = max(MAX_SPEED / sp, 1 - 3 * h)
                    s.vx *= k
                    s.vy *= k
            drag = DRAG * (0.35 if self.lowg(now) else 1.0)
            if any(math.hypot(s.x - g[0], s.y - g[1]) < GOO_R for g in getattr(self, "goo", [])):
                drag = GOO_DRAG      # 🍯
            if now < s.anchor_until:
                drag = 8.0
            sf = getattr(self, "safe", None)
            if sf and math.hypot(s.x - sf[0], s.y - sf[1]) > sf[2]:     # 🟢 outside the safe zone the wind pushes out
                d = math.hypot(s.x, s.y) or 1.0
                s.vx += s.x / d * SAFE_PUSH * h
                s.vy += s.y / d * SAFE_PUSH * h
            if getattr(self, "spinner", False):     # 🌀 the spinning bumper
                d = math.hypot(s.x, s.y)
                if d < SPIN_R + s.r and d > 1e-6:
                    nx, ny = s.x / d, s.y / d
                    s.x, s.y = nx * (SPIN_R + s.r), ny * (SPIN_R + s.r)
                    vn = s.vx * nx + s.vy * ny
                    if vn < 0:
                        s.vx -= 2 * vn * nx
                        s.vy -= 2 * vn * ny
                    s.vx += -ny * SPIN_KICK * 0.1
                    s.vy += nx * SPIN_KICK * 0.1
            k = max(0.0, 1 - drag * h)
            s.vx *= k
            s.vy *= k
            s.x += s.vx * h
            s.y += s.vy * h

    def collide(self, now):
        live = [(i, s) for i, s in enumerate(self.saucers) if not s.out and not s.fall]
        for a in range(len(live)):
            for b in range(a + 1, len(live)):
                i, p = live[a]
                j, q = live[b]
                dx, dy = q.x - p.x, q.y - p.y
                d = math.hypot(dx, dy)
                if d >= p.r + q.r or d < 1e-9:
                    continue
                nx, ny = dx / d, dy / d
                mp, mq = p.mass(now), q.mass(now)
                # push apart by mass
                over = p.r + q.r - d
                p.x -= nx * over * mq / (mp + mq)
                p.y -= ny * over * mq / (mp + mq)
                q.x += nx * over * mp / (mp + mq)
                q.y += ny * over * mp / (mp + mq)
                rel = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny
                if rel <= 0:
                    continue
                imp = (1 + BOUNCE) * rel / (1 / mp + 1 / mq) * (1.3 if self.lowg(now) else 1.0)
                shover = i if (p.vx * nx + p.vy * ny) >= -(q.vx * nx + q.vy * ny) else j
                tm = getattr(self, "teams_on", lambda: False)()
                if q.mirror or p.mirror:      # 🪞 the shove bounces back on whoever made it
                    src, dst, sgn = (p, q, 1) if q.mirror else (q, p, -1)
                    dst.mirror = False
                    src.vx -= sgn * 2 * imp / mp * nx if src is p else -sgn * 2 * imp / mq * nx
                    src.vy -= sgn * 2 * imp / mp * ny if src is p else -sgn * 2 * imp / mq * ny
                    self.event(now, "M", j if dst is q else i)
                    continue
                p.vx -= imp / mp * nx
                p.vy -= imp / mp * ny
                q.vx += imp / mq * nx
                q.vy += imp / mq * ny
                if imp > HIT_EVENT and shover < len(getattr(self, "stats", [])):
                    self.stats[shover]["shoves"] += 1
                q.hit_by, q.hit_at = i, now
                p.hit_by, p.hit_at = j, now
                if imp > HIT_EVENT:
                    self.note_bump(now, i, j, shover, p.x + nx * SAUCER, p.y + ny * SAUCER, nx if shover == i else -nx, ny if shover == i else -ny, imp)
                    self.event(now, "h", round(p.x + nx * SAUCER, 2), round(p.y + ny * SAUCER, 2), round(imp, 1), i, j)
        if len(live) >= 3:   # #2077 a pile-up: one more push-apart pass so the first pass's moves don't leave overlaps
            for a in range(len(live)):
                for b in range(a + 1, len(live)):
                    p, q = live[a][1], live[b][1]
                    dx, dy = q.x - p.x, q.y - p.y
                    d = math.hypot(dx, dy)
                    if d >= p.r + q.r or d < 1e-9:
                        continue
                    nx, ny = dx / d, dy / d
                    mp, mq = p.mass(now), q.mass(now)
                    over = p.r + q.r - d
                    p.x -= nx * over * mq / (mp + mq)
                    p.y -= ny * over * mq / (mp + mq)
                    q.x += nx * over * mp / (mp + mq)
                    q.y += ny * over * mp / (mp + mq)

    # -- 🧪 practice: the last bump, to look at again. Recorded positions only: nothing reads them back into the game.

    def note_bump(self, now, i, j, shover, x, y, nx, ny, imp):
        if self.s.get("mode") != "practice":
            return
        self.finish_bump()     # a new hit ends the recording of the one before
        self.bump_rec = {"at": now, "round": self.round, "hit": [i, j], "by": shover, "x": round(x, 2), "y": round(y, 2),
                         "dir": [round(nx, 3), round(ny, 3)], "imp": round(imp, 1), "R": round(self.radius, 2), "pit": self.pit,
                         "frames": [list(f) for f in getattr(self, "tape", [])]}

    def record_bump(self, now):
        if self.s.get("mode") != "practice":
            return
        f = [now, [[round(s.x, 2), round(s.y, 2), 2 if s.out else 1 if s.fall else 0] for s in self.saucers]]
        self.tape = [x for x in getattr(self, "tape", []) if now - x[0] <= BUMP_BEFORE] + [f]
        rec = getattr(self, "bump_rec", None)
        if rec:
            rec["frames"].append(f)
            if now - rec["at"] >= BUMP_AFTER:
                self.finish_bump()

    def finish_bump(self):
        rec = getattr(self, "bump_rec", None)
        if rec and len(rec["frames"]) > 1:
            t0 = rec["at"]
            self.bump_last = {**{k: v for k, v in rec.items() if k != "at"}, "frames": [[round(t - t0, 3), s] for t, s in rec["frames"]]}
        self.bump_rec = None

    def peek(self, p, a):
        if a.get("what") != "bump" or self.s.get("mode") != "practice":
            raise GameError("The bump replay is for practice rounds.")
        bump = getattr(self, "bump_last", None)
        if not bump:
            raise GameError("No bump to show yet: go and hit someone!")
        return bump

    def segment(self, x, y):
        return int((math.atan2(y, x) % math.tau) / math.tau * BUMPERS) % BUMPERS

    def edges(self, now):
        for i, s in enumerate(self.saucers):
            if s.out or s.fall:
                continue
            if getattr(self, "isles", False):      # 🌉 off the isles or the bridges and down you go
                if not self.on_floor(s.x, s.y):
                    if s.shield:
                        s.shield = False
                        s.vx, s.vy = -s.vx * 0.8, -s.vy * 0.8
                        s.x -= s.vx * 0.05
                        s.y -= s.vy * 0.05
                        self.event(now, "s", i)
                    else:
                        s.fall = now
                        self.event(now, "f", i, s.hit_by if s.hit_by is not None and now - s.hit_at < 4.5 else -1)
                continue
            d = math.hypot(s.x, s.y)
            # #2168.9 a save: over the rim and back without falling
            if d > self.radius:
                s.over_rim = True
            elif s.over_rim and d < self.radius - 0.6:
                s.over_rim = False
                if i < len(getattr(self, "stats", [])):
                    self.stats[i]["saves"] += 1
                s.turbo_until = max(s.turbo_until, now + 2.0)
                self.event(now, "v", i)
            if self.pit and d < self.pit - SAUCER * 0.3:
                if s.shield:  # 🛡️ pops it back out of the pit
                    nx, ny = (s.x / d, s.y / d) if d > 1e-6 else (1.0, 0.0)
                    inward = -(s.vx * nx + s.vy * ny)
                    if inward > 0:
                        s.vx += (1 + BUMPER_KICK) * inward * nx
                        s.vy += (1 + BUMPER_KICK) * inward * ny
                    s.x, s.y = nx * (self.pit + SAUCER * 0.2), ny * (self.pit + SAUCER * 0.2)
                    s.shield = False
                    self.event(now, "s", i)
                    continue
                s.fall = now  # centre over the pit: down it goes
                self.event(now, "f", i, s.hit_by if s.hit_by is not None and now - s.hit_at < 4.5 else -1)
                continue
            if d <= self.radius - SAUCER * 0.2:
                continue
            ang = math.atan2(s.y, s.x) % math.tau
            seg_f = ang / math.tau * BUMPERS
            seg = int(seg_f) % BUMPERS
            frac = seg_f - int(seg_f)
            hit_seg = seg if self.bumpers[seg] else (
                (seg - 1) % BUMPERS if frac < 0.25 and self.bumpers[(seg - 1) % BUMPERS] else
                (seg + 1) % BUMPERS if frac > 0.75 and self.bumpers[(seg + 1) % BUMPERS] else None
            )
            nx, ny = s.x / d, s.y / d
            out = s.vx * nx + s.vy * ny
            if s.shield or hit_seg is not None:
                # clamp inside the rim before evaluating falls so a shrink tick can't skip a bumper or shield (#1346)
                s.x, s.y = nx * (self.radius - SAUCER * 0.2), ny * (self.radius - SAUCER * 0.2)
                if out > 0:
                    s.vx -= (1 + BUMPER_KICK) * out * nx
                    s.vy -= (1 + BUMPER_KICK) * out * ny
                    if hit_seg is not None:   # #2058 an intact bumper takes the hit; the shield is kept
                        self.bumpers[hit_seg] = False
                        self.bump_down = {**getattr(self, "bump_down", {}), hit_seg: now}
                        self.event(now, "b", hit_seg)
                    else:
                        s.shield = False
                        self.event(now, "s", i)
            elif d > self.radius + SAUCER * 0.3:
                s.fall = now  # centre past the rim: over it goes
                self.event(now, "f", i, s.hit_by if s.hit_by is not None and now - s.hit_at < 4.5 else -1)

    # -- power-ups

    def orb_ok(self, x, y):
        d = math.hypot(x, y)
        if getattr(self, "isles", False):
            return self.on_floor(x, y) and abs(x) > 2
        return d < self.target - 1.6 and (not self.pit or d > self.pit + 1.4) and (not getattr(self, "spinner", False) or d > SPIN_R + 1.2)

    def spawn_orb(self, now):
        self.orb_at = now + ORB_EVERY * self.rng.uniform(0.8, 1.2)
        if len(self.orbs) >= ORB_MAX:
            return
        lo = self.pit + 1.5 if self.pit else 0.0
        hi = self.target - 1.8
        for _ in range(12):
            r = math.sqrt(self.rng.uniform(lo * lo, hi * hi))
            a = self.rng.random() * math.tau
            x, y = r * math.cos(a), r * math.sin(a)
            if getattr(self, "isles", False):
                x, y = self.rng.choice((-1, 1)) * ISLE_X + self.rng.uniform(-2, 2), self.rng.uniform(-2, 2)
            if self.orb_ok(x, y) and all(math.hypot(x - s.x, y - s.y) > 2.2 for s in self.saucers if not s.out) and \
                    all(math.hypot(x - o[0], y - o[1]) > 3 for o in self.orbs):
                self.orbs.append([round(x, 2), round(y, 2), self.rng.choice(POWERS)])
                return

    def pickups(self, now):
        for o in list(self.orbs):
            for i, s in enumerate(self.saucers):
                if s.out or s.fall or math.hypot(s.x - o[0], s.y - o[1]) > ORB_REACH:
                    continue
                self.orbs.remove(o)
                kind = o[2]
                if kind == "heavy":
                    s.heavy_until = now + POWER_SECS
                elif kind == "turbo":
                    s.turbo_until = now + POWER_SECS
                    s.cool_until = min(s.cool_until, now + TURBO_COOL)
                elif kind == "shield":
                    s.shield = True
                elif kind == "anchor":
                    s.anchor = True
                elif kind == "mirror":
                    s.mirror = True
                elif kind == "freeze":
                    rivals = [(math.hypot(o.x - s.x, o.y - s.y), j) for j, o in enumerate(self.saucers)
                              if j != i and not o.out and not o.fall and math.hypot(o.x - s.x, o.y - s.y) <= FREEZE_RANGE]   # #1349
                    if rivals:
                        j = min(rivals)[1]
                        self.saucers[j].frozen_until = now + FREEZE_SECS
                        self.event(now, "z", j, i)
                else:
                    self.blast(s.x, s.y, SHOCK_R, SHOCK_SPEED, i, now, skip=i)
                    self.event(now, "w", round(s.x, 2), round(s.y, 2), i)
                self.event(now, "p", i, kind)
                break

    def blast(self, x, y, reach, speed, by, now, skip=None):
        """Push every saucer near (x, y) away from it (a ⚡ shockwave or a ☄️ meteor)."""
        for j, s in enumerate(self.saucers):
            if j == skip or s.out or s.fall:
                continue
            dx, dy = s.x - x, s.y - y
            d = math.hypot(dx, dy)
            if d >= reach:
                continue
            if d < 1e-6:
                dx, dy, d = math.cos(j), math.sin(j), 1.0
            k = speed * (1 - 0.5 * d / reach) / (HEAVY_MASS if now < s.heavy_until else 1.0)
            s.vx += dx / d * k
            s.vy += dy / d * k
            if by != j:
                s.hit_by, s.hit_at = by, now

    def land_meteors(self, now):
        for m in [m for m in self.meteors if now >= m[2]]:
            self.meteors.remove(m)
            self.blast(m[0], m[1], METEOR_R, METEOR_SPEED, m[3], now)
            self.event(now, "m", round(m[0], 2), round(m[1], 2))

    def check_falls(self, now):
        changed = False
        timed = self.s.get("mode") in ("points", "practice")
        for i, s in enumerate(self.saucers):
            if timed and s.out and s.respawn_at and now >= s.respawn_at:
                # 🎯 / 🧪 back on the deck after a moment
                s.out, s.fall, s.respawn_at = False, 0.0, 0.0
                s.x, s.y, s.vx, s.vy = 0.0, 0.0, 0.0, 0.0
                s.hit_by = None
                self.event(now, "n", i)
                changed = True
                continue
            if s.fall and not s.out and now - s.fall >= FALL_SECS and s.boss:
                s.out = True
                self.event(now, "B")
                ids = [pid for pid in self.seats if pid in self.room.players]
                self.stage = "done"
                self.finish_match(None, f"🤝 The giant saucer goes over! Everyone wins (round {self.round}).", team_winner_ids=ids)
                return True
            if s.fall and not s.out and now - s.fall >= FALL_SECS:
                s.out = True
                s.gx, s.gy = s.x * 0.5, s.y * 0.5   # the ghost starts above where it went over, nudged in
                s.sx = s.sy = 0.0
                s.cool_until = now + 1.0
                changed = True
                r = self.room
                p = r.players.get(self.seats[i])
                by = s.hit_by if s.hit_by is not None and now - s.hit_at < 4.5 else None
                q = r.players.get(self.seats[by]) if by is not None and by < len(self.seats) else None
                if i < len(self.stats):
                    self.stats[i]["falls"] += 1
                if timed:
                    s.respawn_at = now + RESPAWN
                    if by is not None and by < len(self.seats):
                        self.points[by] += 3
                        self.stats[by]["ko"] += 1
                    elif i < len(self.seats):
                        self.points[i] = max(0, self.points[i] - 1)
                    by = None if by is not None and by >= len(self.seats) else by
                if by is not None and by < len(self.seats) and not timed:
                    self.stats[by]["ko"] += 1
                if by is not None and by < len(self.seats):
                    self.kos[by] += 1
                    rko = getattr(self, "rko", None) or [0] * len(self.seats)
                    rko[by] += 1
                    self.rko = rko
                    if rko[by] == 2 and q:
                        self.award(q, "double_ko")
                        self.moment(f"💥 {q.name}: DOUBLE KO!", "gold", "boom")
                    rev = getattr(self, "last_ko", None) or {}
                    p = p if i < len(self.seats) else None
                    if q and p and rko[by] != 2 and rev.get(by) == i:   # 🔁 the saucer that last knocked `by` off is now the one going over
                        self.moment(f"🔁 {q.name} gets revenge on {p.name}!", "gold", "tag")
                    elif q and p and getattr(self, "first_blood", None) != self.round:   # 🩸 the round's first knockout
                        self.moment(f"🩸 First blood: {q.name} knocks {p.name} off!", "cool", None)
                    rev[i] = by
                    self.last_ko = rev
                    self.first_blood = self.round
                ghost = "👻 " if q is not None and by is not None and self.saucers[by].out else ""
                r.add_log(f"🕳️ {ghost}{q.name} knocked {p.name if p else '?'} off!" if q else
                          f"🕳️ {p.name if p else '?'} drifted off the edge.", "power")
        if changed:
            self.check_round(now)
        return changed

    def teams_on(self):
        return bool(self.s.get("teams")) and len(self.seats) in (4, 6) and self.s.get("mode", "elim") == "elim"

    def check_round(self, now):
        if self.s.get("mode") in ("points", "practice"):
            return
        left = [i for i, s in enumerate(self.saucers) if not s.out and not s.fall]
        falling = [i for i, s in enumerate(self.saucers) if s.fall and not s.out]
        r = self.room
        if self.s.get("mode") == "boss":
            if any(i < len(self.seats) for i in left) or falling:
                return
            self.stage = "done"
            return self.finish_match(None, "🛸 The giant saucer clears the deck: it wins this time. Again?", draw=True)
        if self.teams_on():
            sides = {i % 2 for i in left}
            if len(sides) > 1 or falling:
                return
            if sides:
                t = sides.pop()
                mates = [i for i in range(len(self.seats)) if i % 2 == t]
                for i in mates:
                    self.wins[i] += 1
                names = " & ".join(r.players[self.seats[i]].name for i in mates if self.seats[i] in r.players)
                if self.wins[mates[0]] >= self.s["target"]:
                    self.stage = "done"
                    return self.finish_match(None, f"🏆 Team {names} wins the match!", team_winner_ids=[self.seats[i] for i in mates])
                r.add_log(f"🏁 Team {names} wins round {self.round}!", "big")
            self.stage = "over"
            self.next_at = now + ROUND_PAUSE
            return
        if len(left) > 1 or falling:
            return
        if left:
            i = left[0]
            self.wins[i] += 1
            p = r.players.get(self.seats[i])
            name = p.name if p else "?"
            if self.wins[i] >= self.s["target"]:
                self.stage = "done"
                rest = max([w for j, w in enumerate(self.wins) if j != i] or [0])
                ko = self.kos[i] if self.kos else 0
                return self.finish_match(p, f"🏆 {name} wins the match, {self.wins[i]} rounds to {rest}"
                                            f"{f' with {ko} knockout' + ('s' if ko != 1 else '') if ko else ''}!")
            r.add_log(f"🏁 {name} wins round {self.round}!", "big")
        else:
            r.add_log(f"🤝 Round {self.round} is a draw — everyone fell.", "big")
        self.stage = "over"
        self.next_at = now + ROUND_PAUSE

    def state(self, now, r2=lambda v: v):
        sk = self.until_shrink(now)
        return {
            "rd": self.round, "st": self.stage, "R": r2(self.radius),
            "bm": "".join("1" if b else "0" for b in self.bumpers),
            "s": [[r2(s.x), r2(s.y), r2(s.vx), r2(s.vy), int(now < s.dash_until),
                   r2(max(0.0, s.cool_until - now)), 2 if s.out else 1 if s.fall else 0,
                   s.powers(now), r2(s.gx), r2(s.gy),
                   # #1353 seconds left on 🪨 heavy, 🔁 turbo and 🧊 frozen, for the on-stage timers
                   [r2(max(0.0, s.heavy_until - now)), r2(max(0.0, s.turbo_until - now)), r2(max(0.0, s.frozen_until - now))]] for s in self.saucers],
            "o": self.orbs,
            "mt": [[r2(m[0]), r2(m[1]), r2(max(0.0, m[2] - now)), m[3]] for m in self.meteors],
            "sk": -1 if sk is None else round(sk, 1),
            "sd": int(self.squeeze),
            "ko": self.kos,
            "nx": (r2(max(self.floor(), self.target - SHRINK_BY * (0.6 if self.s.get("size") == "gentle" else 1.0))) if sk is not None and sk <= SHRINK_WARN else -1),
            "goo": [[g[0], g[1], r2(max(0.0, g[2] - now))] for g in getattr(self, "goo", [])],
            "safe": getattr(self, "safe", None), "lg": int(self.lowg(now)),
            "lgIn": r2(max(0.0, getattr(self, "lowg_at", 0.0) - now)) if self.s.get("lowgrav") and getattr(self, "lowg_at", 0.0) else -1,
            "pts": getattr(self, "points", []), "rs": [r2(s.r) for s in self.saucers], "shp": [s.shape for s in self.saucers],
            "left": r2(max(0.0, POINTS_SECS - (now - self.started))) if self.s.get("mode") in ("points", "practice") and self.started else -1,
        }

    def broadcast(self, now):
        self.events = [e for e in self.events if now - e[1] < EVENT_KEEP]
        d = self.state(now, lambda v: round(v, 3))
        d["ev"] = [[n, *e] for n, _, e in self.events]
        self.room.push_fast(d)

    # -- bots: stay central, get behind a rival near the edge, then dash through them

    def bot_think(self, i, level, now):
        if now < self.bot_next[i]:
            return
        react, noise, eager = BOT[level]
        self.bot_next[i] = now + react * self.rng.uniform(0.7, 1.3)
        me = self.saucers[i]
        if me.out:
            return self.ghost_think(i, level, now)
        if me.fall:
            return
        R = self.radius
        rivals = [(j, s) for j, s in enumerate(self.saucers) if j != i and not s.out and not s.fall]
        if not rivals:
            me.sx = me.sy = 0.0
            return
        d_me = math.hypot(me.x, me.y)
        # a rival dashing at us: sidestep (hard bots mostly, normal sometimes)
        if level != "easy" and self.rng.random() < (0.9 if level == "hard" else 0.4):
            for j, s in rivals:
                if now < s.dash_until:
                    rx, ry = me.x - s.x, me.y - s.y
                    dist = math.hypot(rx, ry)
                    if dist < 5 and (s.vx * rx + s.vy * ry) > 0.7 * math.hypot(s.vx, s.vy) * dist:
                        # perpendicular to their path, toward the centre side
                        px, py = -s.vy, s.vx
                        if px * -me.x + py * -me.y < 0:
                            px, py = -px, -py
                        m = math.hypot(px, py) or 1
                        self.steer(me, px / m, py / m)
                        return
        # a meteor about to land on us: get out from under it
        for m in self.meteors:
            if level != "easy" and m[2] - now < 0.8 and math.hypot(me.x - m[0], me.y - m[1]) < METEOR_R * 0.8:
                ax, ay = me.x - m[0], me.y - m[1]
                if self.pit:   # #2061 in the ring, slide round it along the track (never straight at the pit)
                    tx_, ty_ = -me.y, me.x
                    if tx_ * ax + ty_ * ay < 0:
                        tx_, ty_ = -tx_, -ty_
                    mid = (self.radius + self.pit) / 2
                    k = (mid - d_me) / (d_me or 1e-6)
                    ax, ay = tx_ + me.x * k * 0.5, ty_ + me.y * k * 0.5
                elif ax * me.x + ay * me.y > 0:  # don't flee outward: slide round it toward the middle
                    ax, ay = -me.x, -me.y
                self.steer(me, ax, ay)
                return
        # too close to the edge: get back toward the middle (of the ring, in the 🍩 arena)
        pit = self.pit
        if pit:
            safe = (R - pit) * (0.22 if level == "hard" else 0.14)
            mid = (R + pit) / 2
            if d_me < pit + SAUCER + safe or d_me > R - SAUCER - safe:
                k = (mid - d_me) / (d_me or 1e-6)
                self.steer(me, me.x * k, me.y * k)
                return
        elif d_me > R * (0.62 if level == "hard" else 0.72):
            self.steer(me, -me.x, -me.y)
            # #1351 sliding outward fast near an open rim: a recovery dash back in (not easy bots)
            seg = int((math.atan2(me.y, me.x) % math.tau) / math.tau * BUMPERS) % BUMPERS
            out_v = (me.vx * me.x + me.vy * me.y) / (d_me or 1e-6)
            if (level != "easy" and not self.bumpers[seg] and not me.shield and d_me > R * 0.8 and out_v > 1.5
                    and now >= me.cool_until and now >= me.frozen_until):
                self.dash(i, now)
            return
        near = min(math.hypot(s.x - me.x, s.y - me.y) for _, s in rivals)
        # an orb close by, and nobody close enough to charge us: grab it
        # (#675: in the 🍩 ring, never one whose straight path crosses the pit)
        orbs = [o for o in self.orbs if not self.crosses_pit(me.x, me.y, o[0], o[1])] if pit else self.orbs
        if orbs and near > 3.5:
            reach = {"easy": 3.0, "normal": 4.5, "hard": 6.0}[level]
            # #1352 not all orbs are equal: a shield when we're near the rim, a shockwave when rivals crowd us
            crowd = sum(1 for _, s in rivals if math.hypot(s.x - me.x, s.y - me.y) < 5)
            def want(o):
                bonus = 0.0
                if level != "easy":
                    if o[2] == "shield" and d_me > R * 0.5 and not me.shield:
                        bonus = 1.5
                    elif o[2] == "shock" and crowd >= 2:
                        bonus = 1.5
                return math.hypot(o[0] - me.x, o[1] - me.y) - bonus
            ox, oy, _ = min(orbs, key=want)
            if math.hypot(ox - me.x, oy - me.y) < reach:
                self.steer(me, ox - me.x, oy - me.y)
                return
        # victim: the rival easiest to push out (nearest the edge, and close to us)
        def ease(js):
            j, s = js
            d = math.hypot(s.x, s.y)
            edge = min(R - d, d - pit) if pit else R - d
            # #2062 in a free-for-all, lean on the match leader
            lead = 0.8 * (self.wins[j] - min(self.wins)) if level != "easy" and len(rivals) > 1 and j < len(self.wins) else 0.0
            return edge + 0.5 * math.hypot(s.x - me.x, s.y - me.y) + (1.5 if s.shield else 0) - lead
        j, t = min(rivals, key=ease)
        dt_ = math.hypot(t.x, t.y) or 1e-6
        ux, uy = t.x / dt_, t.y / dt_  # outward through the target
        if pit and dt_ - pit < R - dt_:
            ux, uy = -ux, -uy           # nearer the pit: shove it inward instead
        # line up on the inside of the target, then charge outward through it
        bx, by = t.x - ux * 2.6 * SAUCER, t.y - uy * 2.6 * SAUCER
        bx += self.rng.gauss(0, noise)
        by += self.rng.gauss(0, noise)
        to_b = math.hypot(bx - me.x, by - me.y)
        lined = (me.x * ux + me.y * uy) < (t.x * ux + t.y * uy) - SAUCER
        gap = math.hypot(t.x - me.x, t.y - me.y)
        inward = pit and (ux * t.x + uy * t.y) < 0
        # a dash toward the pit carries you in after them: careful bots only take it from well back
        reach = 4.5 if not inward else 3.0 if level == "easy" or d_me - pit > 4.0 else 0.0
        if lined and gap < reach and now >= me.cool_until and now >= me.frozen_until and self.rng.random() < eager:
            self.steer(me, t.x - me.x, t.y - me.y)
            self.dash(i, now)
            return
        if to_b > 0.6:
            self.steer(me, bx - me.x, by - me.y)
        else:
            self.steer(me, t.x - me.x, t.y - me.y)

    def crosses_pit(self, ax, ay, bx, by):
        """Does the straight line from a to b pass over the ring arena's pit (with a saucer's width to spare)?"""
        dx, dy = bx - ax, by - ay
        L = dx * dx + dy * dy
        t = 0.0 if L == 0 else max(0.0, min(1.0, -(ax * dx + ay * dy) / L))
        return math.hypot(ax + t * dx, ay + t * dy) < self.pit + SAUCER

    def ghost_think(self, i, level, now):
        """👻 a bot ghost hunts the leader still floating (most wins), aiming where it's heading."""
        me = self.saucers[i]
        live = [(j, s) for j, s in enumerate(self.saucers) if not s.out and not s.fall]
        if not live:
            me.sx = me.sy = 0.0
            return
        _, noise, eager = BOT[level]
        j, t = max(live, key=lambda js: (self.wins[js[0]], -math.hypot(js[1].x, js[1].y)))
        tx, ty = t.x + t.vx * METEOR_DELAY * 0.6, t.y + t.vy * METEOR_DELAY * 0.6
        dx, dy = tx - me.gx, ty - me.gy
        d = math.hypot(dx, dy)
        if d < 0.9 + noise and now >= me.cool_until and self.rng.random() < eager:
            self.dash(i, now)
        if d > 0.4:
            self.steer(me, dx, dy)
        else:
            me.sx = me.sy = 0.0

    @staticmethod
    def steer(s, dx, dy):
        m = math.hypot(dx, dy)
        s.sx, s.sy = (dx / m, dy / m) if m > 1e-6 else (0.0, 0.0)

    # -- the rest of the contract

    def bot_ready(self):
        return False  # bots steer inside frame()

    def on_leave(self, p):
        i = self.seat(p)
        p.eliminated = True
        r = self.room
        r.add_log(f"{p.name} left the platform.")
        if i is not None:   # #2076 a leaver's meteors still in the air go with them
            self.meteors = [m for m in self.meteors if m[3] != i]
        if i is not None and not self.saucers[i].out:
            self.saucers[i].out = True
            if self.stage == "play":
                self.check_round(time.time())
        left = r.contenders()
        if len(left) == 1 and r.phase == "playing":
            r.finish(left[0], f"🏳️ Everyone else left — {left[0].name} wins!")
        elif not left and r.phase == "playing":
            r.finish(None, "Everyone left.")

    def meta(self, p):
        i = self.seat(p)
        return "" if i is None else f"🏁 {self.wins[i]}"

    def final_scores(self):
        return {pid: self.wins[i] for i, pid in enumerate(self.seats)}

    def view(self, p):
        now = time.time()
        self.upgrade()
        return {"sumo": {
            **self.state(now),
            "seats": self.seats, "me": self.seat(p), "round": self.round, "wins": self.wins,
            "target": self.s["target"], "stage": self.stage, "R0": RADIUS, "saucer": SAUCER, "meteorR": METEOR_R,
            "pit": self.pit, "nb": BUMPERS, "ghosts": bool(self.s.get("ghosts", True)),
            "countdown": max(0.0, self.next_at - now) if self.stage in ("countdown", "over") else 0,
            "dashCool": DASH_COOL, "meteorCool": METEOR_COOL, "seq": self.ev_seq,
            "mode": self.s.get("mode", "elim"), "teams": self.teams_on(), "spinner": bool(getattr(self, "spinner", False)), "spinR": SPIN_R,
            "isles": bool(getattr(self, "isles", False)), "isle": [ISLE_X, ISLE_R, BRIDGE_Y, BRIDGE_W], "gooR": GOO_R,
            "stats": getattr(self, "stats", []), "boss": len(self.saucers) > len(self.seats),
        }}
