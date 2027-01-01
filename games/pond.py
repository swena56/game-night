"""Frozen Pond: an original ice-fishing game for 2–6 players, everyone fishing at once against the clock.

Drill up to three holes anywhere on the shared pond (it takes a couple of seconds) and drop your line in one.
Schools of fish drift under the ice on slow paths: shallow ones show as shadows, deep ones only as bubbles.
A line near a school gets bites. When the bobber dips, hook it quickly (about a second); then the fight:
hold to reel while the fish is tired, ease off when it lunges, or the line snaps. Reel it all the way in to land it.

🐟 Perch 10 (easy), 🐠 trout 25, 🦈 pike 60 (pulls hard, long line), ✨ the golden char 150 (once a pond, fast and
fierce, it shows up partway through). ❄️ Snow squalls hide the shadows for a while.
Most points when the time runs out wins.

The server runs everything on its own clock (bites, the fish's lunges, snaps and landings), so `simulate.py` can
fast-forward: on_timeout jumps the game's clock to the next event.
"""
import math
import random
import time

from .base import Game, GameError

R = 12.0              # pond radius (m)
HOLE_GAP = 1.6
HOLES = 3
DRILL = 2.0
WINDOW = 1.0          # seconds to hook a bite
RETIE = 1.6           # after a snap or a landing, the line goes back in after this
MISS_REST = 0.8
FIGHT_DT = 0.05
FIGHT_MAX = 30.0
OVERTIME = 8.0        # a fish already on when the horn goes may still be landed, for this long
RUN_SECS = 50.0       # 🐠 the trout run swims in for the last this-many seconds
BITE_SIGMA = 2.3      # how far (m) a school's pull on a line reaches
BITE_STEP = 0.25
# species: points, line to reel (m), tension per second reeling into a lunge, lunge seconds, rest seconds, pull rate
FISH = {
    "perch": {"pts": 10, "L": 4.0, "k": 0.8, "pull": (0.5, 1.1), "rest": (1.2, 2.4), "weight": (0.3, 1.5), "icon": "🐟", "name": "perch"},
    "trout": {"pts": 25, "L": 7.0, "k": 1.05, "pull": (0.6, 1.4), "rest": (1.0, 2.2), "weight": (0.8, 5.0), "icon": "🐠", "name": "trout"},
    "pike":  {"pts": 60, "L": 11.0, "k": 1.35, "pull": (0.9, 2.0), "rest": (1.0, 2.0), "weight": (2.0, 18.0), "icon": "🦈", "name": "pike"},
    "char":  {"pts": 150, "L": 9.0, "k": 1.7, "pull": (0.5, 1.0), "rest": (0.7, 1.4), "weight": (1.0, 8.0), "icon": "✨", "name": "golden char"},
    # #2159.1 the old muskie: circles a few holes (teasing, no bites) before it settles on one
    "muskie": {"pts": 100, "L": 12.0, "k": 1.25, "pull": (1.4, 2.4), "rest": (1.6, 2.6), "weight": (8.0, 25.0), "icon": "🐊", "name": "old muskie"},
    # #2159.18 the last-minute mystery fish: what it is worth only shows when it is landed
    "mystery": {"pts": 0, "L": 8.0, "k": 1.3, "pull": (0.6, 1.5), "rest": (0.9, 1.8), "weight": (1.0, 20.0), "icon": "❓", "name": "mystery fish"},
}
MYSTERY_PTS = (20, 40, 80, 120, 200)
MYSTERY_SECS, MYSTERY_WARN = 30.0, 8.0
# #2159.4 lures: each favours one species (the rest bite a little less)
LURES = {"plain": (None, "🪝 Plain hook"), "jig": ("perch", "🟢 Jig: perch"), "minnow": ("trout", "🐟 Minnow: trout"),
         "spoon": ("pike", "🥄 Spoon: pike & muskie")}
LURE_MATCH, LURE_MISS = 1.6, 0.85
BOBBERS = ("red", "green", "pink", "camo", "gold", "silver")     # #2159.19 cosmetic, unlocked on the player's device
# #2159.5 upgrades: one for every UPGRADE_EVERY fish landed; reel speed or a stronger line, two of each at most
UPGRADE_EVERY, UPGRADE_MAX, UPGRADE_REEL, UPGRADE_LINE = 3, 2, 0.15, 0.12
MIXED_BONUS = 30            # #2159.6 three different species
DOUBLE_SECS, DOUBLE_BONUS = 1.5, 10      # #2159.16 two anglers hook within this of each other
GENTLE_TAU, GENTLE_FRAC = 0.35, 0.4      # #2159.2 catch-and-release: landed with the line this slack → +40%
DEEP_R, DEEP_PTS, DEEP_W, DEEP_K = 2.6, 1.5, 1.6, 1.2   # #2159.7 the deep hole: bigger fish, harder fights
CUR_SIGMA, CUR_BOOST = 3.2, 0.7          # #2159.8 the warm current: schools near it bite more
BAIT_START, BAIT_TIN, TIN_EVERY, TIN_MAX, TIN_REACH = 6, 3, 22.0, 3, 1.6   # #2159.14
NUDGE_AFTER = 18.0          # #2159.15 a quiet hole gets a hint after this long (or two misses in a row)
REEL_V, SLACK_V, LUNGE_TAKE, LUNGE_REEL = 2.4, 0.9, 0.8, 0.4
BOT_HOOK = {"easy": (0.78, 0.25), "normal": (0.5, 0.15), "hard": (0.34, 0.08)}
BOT_LAG = {"easy": 0.42, "normal": 0.26, "hard": 0.13}
BOT_FORGET = {"easy": 0.22, "normal": 0.07, "hard": 0.0}


def school_pos(s, t):
    """Where a school's centre is at game time t."""
    if s.get("path"):
        return path_pos(s["path"], t)
    x = s["cx"] + s["a1"] * math.cos(s["w1"] * t + s["p1"]) + s["a2"] * math.cos(s["w2"] * t + s["p2"])
    y = s["cy"] + s["b1"] * math.sin(s["w1"] * t + s["p1"]) + s["b2"] * math.sin(s["w2"] * t + s["p2"])
    return x, y


def path_pos(path, t):
    """#2159.1: a fish visiting holes: it glides from one to the next and circles each one (2 laps a stop)."""
    if t <= path[0][2]:
        x, y, t0 = path[0]
        return x + 0.9, y
    for k in range(len(path)):
        x, y, t0 = path[k]
        t1 = path[k + 1][2] if k + 1 < len(path) else 1e9
        if t < t1 - 2.0 or k + 1 == len(path):
            a = (t - t0) * 1.6
            return x + 0.9 * math.cos(a), y + 0.9 * math.sin(a)
        if t < t1:
            u = (t - (t1 - 2.0)) / 2.0
            a = (t1 - 2.0 - t0) * 1.6
            sx, sy = x + 0.9 * math.cos(a), y + 0.9 * math.sin(a)
            nx, ny = path[k + 1][0] + 0.9, path[k + 1][1]
            return sx + (nx - sx) * u, sy + (ny - sy) * u
    return path[-1][0], path[-1][1]


def current_pos(c, t):
    """#2159.8: the warm current's centre drifts on a slow loop."""
    return c["cx"] + c["a"] * math.cos(c["w"] * t + c["p"]), c["cy"] + c["b"] * math.sin(c["w"] * t + c["p"])


def lure_factor(s, lure):
    want = LURES.get(lure or "plain", LURES["plain"])[0]
    if not want:
        return 1.0
    kind = "pike" if s["kind"] == "muskie" else s["kind"]
    return LURE_MATCH if kind == want else LURE_MISS


def school_live(s, t):
    return s.get("t0", -1e9) <= t <= s.get("t1", 1e9) and not s.get("gone")


# #1081: the lure's depth. "mid" fishes both layers as before; jigging shallow or deep favours that layer's schools
DEPTHS = ("shallow", "mid", "deep")
DEPTH_MATCH, DEPTH_MISS = 1.5, 0.4


def depth_factor(s, depth):
    if depth not in ("shallow", "deep"):
        return 1.0
    return DEPTH_MATCH if bool(s.get("deep")) == (depth == "deep") else DEPTH_MISS


def bite_rate(schools, x, y, t, depth="mid", lure=None, current=None):
    """Bites per second at (x, y) at time t, and each school's share."""
    parts = []
    cxy = current_pos(current, t) if current else None
    for s in schools:
        if not school_live(s, t) or t < s.get("bite_from", -1e9):
            parts.append(0.0)
            continue
        sx, sy = school_pos(s, t)
        d2 = (x - sx) ** 2 + (y - sy) ** 2
        v = s["rate"] * depth_factor(s, depth) * lure_factor(s, lure) * math.exp(-d2 / (2 * BITE_SIGMA ** 2))
        if cxy:
            v *= 1 + CUR_BOOST * math.exp(-((sx - cxy[0]) ** 2 + (sy - cxy[1]) ** 2) / (2 * CUR_SIGMA ** 2))
        parts.append(v)
    return sum(parts), parts


def fight_state(f, upto):
    """Run a fight from its start to `upto` seconds in: (p, tension, outcome, at). outcome: None | land | snap | escape."""
    toggles = f["toggles"]
    segs = f["segs"]
    fish = FISH[f["kind"]]
    rv, km, L = REEL_V * f.get("rv", 1.0), fish["k"] * f.get("km", 1.0), f.get("L", fish["L"])
    p = tau = 0.0
    reel = False
    ti = 0
    si, seg_end = 0, segs[0][0]
    n = int(min(upto, FIGHT_MAX) / FIGHT_DT + 1e-9)
    for step in range(n):
        while ti < len(toggles) and toggles[ti] <= step:
            reel = not reel
            ti += 1
        t = step * FIGHT_DT
        while t >= seg_end and si < len(segs) - 1:
            si += 1
            seg_end += segs[si][0]
        lunge = segs[si][1]
        if reel and not lunge:
            p += rv * FIGHT_DT
            tau += 0.04 * FIGHT_DT
        elif reel and lunge:
            p += LUNGE_REEL * FIGHT_DT
            tau += km * FIGHT_DT
        else:
            tau = max(0.0, tau - SLACK_V * FIGHT_DT)
            if lunge:
                p = max(0.0, p - LUNGE_TAKE * FIGHT_DT)
        if tau >= 1.0:
            return p, 1.0, "snap", (step + 1) * FIGHT_DT
        if p >= L:
            return L, tau, "land", (step + 1) * FIGHT_DT
    if upto >= FIGHT_MAX:
        return p, tau, "escape", FIGHT_MAX
    return p, tau, None, n * FIGHT_DT


def lunging(f, t):
    """Is the fish lunging t seconds into the fight, and when does that phase end?"""
    acc = 0.0
    for d, lunge in f["segs"]:
        if t < acc + d:
            return lunge, acc + d
        acc += d
    return f["segs"][-1][1], FIGHT_MAX


class Pond(Game):
    id = "pond"
    solo_bots = 2
    category = "party"
    family = None
    howto = [
        "Where to drill: tap the ice near the fish shadows, the bubbles or a pulsing ⛏ sonar ping (or press ⛏ Drill here). Up to 3 holes, 2 seconds each, any time you haven't a fish on. Tap one of your holes to move your line there.",
        "Your line is the thick yellow one, the ring round your hole is its reach and the sonar box shows your lure's depth and the fish near it. Nibbles are fish looking: wait. When it STRIKES (flag up, red button, buzz), tap within about a second to hook it (the button or Space).",
        "Then fight it: hold to reel while the fish is tired, let go when it lunges (the line goes taut and red), or the line snaps. Reel it all the way in to land it.",
        f"If you already hooked a fish when the horn sounds, you have up to {OVERTIME:g} more seconds to land it. No new hooks after the horn.",
        "The catch log records each landed fish and escape with its species, weight, hole location and result.",
        "Everyone fishes the same frozen pond at once. 🐟 Perch 10, 🐠 trout 25, 🦈 pike 60, ✨ the golden char 150 (once a pond). ❄️ Squalls hide the shadows and the pings. Most points when time runs out wins.",
        "🪝 Lures (L): a jig for perch, a minnow for trout, a spoon for pike and the muskie. 🕳️ The deep hole holds bigger fish (×1.5) that fight harder; ♨️ the warm current makes the schools near it bite more.",
        "🐊 The old muskie (100) circles a few holes before it takes one; ❓ the mystery fish comes in for the last 30 s, worth 20–200. Three different species: 🎨 +30. Two anglers hooked at once: 👯 +10 each. Every 3 fish: 🛠 an upgrade (faster reel or a stronger line).",
    ]
    name = "Frozen Pond"
    icon = "🧊"
    blurb = "Drill a hole → drop your line → wait for a nibble → reel when it strikes (hold to reel, ease off when it lunges)."
    min_players = 2
    max_players = 6
    badges = {**Game.badges,
              "pike": ("🦈", "Pike wrangler", "Land a pike"),
              "char": ("✨", "Golden char", "Land the golden char"),
              "creel": ("🧺", "Full creel", "Land 8 fish in one pond")}
    record_defaults = {"squalls": True, "bait": False, "release": False, "goal": True}   # #2159
    settings_schema = {
        "minutes": ("Time", [(3, "3 minutes"), (2, "2 minutes"), (4, "4 minutes")], 3),
        "squalls": ("❄️ Squalls", [(True, "On"), (False, "Off: a quiet pond")], True),
        "bait": ("🪱 Bait", [(False, "Unlimited"), (True, f"Limited: {BAIT_START} each + bait tins on the ice")], False),
        "release": ("🫧 Catch & release", [(False, "Off"), (True, f"On: a gently landed fish (slack line) is worth +{int(GENTLE_FRAC * 100)}%")], False),
        "goal": ("🤝 Pond goal", [(True, "On: everyone gets a bonus when the pond's total hits the goal"), (False, "Off")], True),
    }

    # -- the clock: game time T (seconds since the start); on_timeout may jump it forward (simulate.py)

    def T(self):
        return time.time() + self.skew - self.t_start

    def real(self, t):
        return self.t_start + t - self.skew

    # -- setup

    def start(self, seated, rng):
        self.rng = rng
        self.seats = [p.id for p in seated]
        self.t_start = time.time() + 3.0       # a short countdown
        self.skew = 0.0
        self.t_end = self.total
        self.char_by = None
        self.catch_id = 0
        self.holes = []                         # {"x", "y", "o": seat, "at": ready time}
        self.make_schools(rng, len(seated))
        sq = []
        t = rng.uniform(35, 60)
        while t < self.t_end - 20:
            sq.append([round(t, 1), round(t + rng.uniform(8, 12), 1)])
            t += rng.uniform(55, 80)
        self.squalls = sq if self.s.get("squalls", True) else []
        # #2159.7 the deep hole: a marked patch of dark ice, off the middle
        a, d = rng.uniform(0, 6.28), rng.uniform(4.5, R - 4.0)
        self.deep = {"x": round(d * math.cos(a), 2), "y": round(d * math.sin(a), 2), "r": DEEP_R}
        # #2159.8 the warm current: a slow loop round the pond
        self.current = {"cx": 0.0, "cy": 0.0, "a": round(rng.uniform(4, 6.5), 2), "b": round(rng.uniform(4, 6.5), 2),
                        "w": round(rng.uniform(0.05, 0.08) * rng.choice((1, -1)), 4), "p": round(rng.uniform(0, 6.28), 3)}
        self.tins, self.tin_id, self.tin_at = [], 0, TIN_EVERY * 0.5     # #2159.14 bait tins (limited bait only)
        self.last_hook = None                   # #2159.16 (pid, t) of the latest hook
        self.close = None                       # #2159.20 the closest escape so far
        self.goal = {"target": 0, "got": 0, "done": False}
        if self.s.get("goal", True):
            self.goal["target"] = int(round(len(seated) * 70 * self.total / 180 / 10) * 10)
        for p in seated:
            g = p.g
            g.points, g.catches, g.biggest, g.history = 0, [], 0, []
            g.line = {"st": "idle"}
            g.depth = "mid"
            g.lure = "plain"
            g.tokens, g.ups = 0, {"reel": 0, "line": 0}
            g.kinds, g.mixed = [], False
            g.heavy = None                      # #2159.13 heaviest fish landed {kind, weight}
            g.bait = BAIT_START if self.s.get("bait") else None
            g.miss_run = 0
            g.bobber = "red"
            g.drilling = None
            g.act_at = rng.uniform(0.3, 1.5) if p.bot else None
            g.hook_ok = True
        self.room.turn = None
        self.room.bot_at = 0
        self.room.add_log(f"🎣 Frozen Pond: {int(self.total // 60)} minutes on the ice. Drill, drop, hook and reel!", "big")
        # #2159.18 a clear warning before the mystery fish swims in
        self.moment(f"❓ Something big stirs under the ice… a MYSTERY FISH arrives in {int(MYSTERY_WARN)} s!", "cool", "good",
                    at=self.real(self.t_end - MYSTERY_SECS - MYSTERY_WARN))
        self.schedule()

    @property
    def total(self):
        v = self.s.get("minutes", 3)
        return (v if v in (2, 3, 4) else 3) * 60.0

    def make_schools(self, rng, n):
        sch = []
        kinds = ["perch", "perch", "trout", "perch", "trout", "pike"] + ["perch", "trout"] * 2
        for k in range(4 + min(n, 4)):
            kind = kinds[k % len(kinds)]
            deep = kind == "pike" or rng.random() < 0.3
            cx, cy = rng.uniform(-3, 3), rng.uniform(-3, 3)
            room = R - 2.0 - math.hypot(cx, cy)
            a1 = rng.uniform(0.35, 0.6) * room
            a2 = rng.uniform(0.15, 0.35) * room
            b1 = rng.uniform(0.35, 0.6) * room
            b2 = rng.uniform(0.1, 0.3) * room
            sp = {"perch": 1.0, "trout": 0.8, "pike": 0.55}[kind]
            sch.append({"kind": kind, "deep": deep, "n": {"perch": 9, "trout": 6, "pike": 1}[kind],
                        "rate": {"perch": 0.3, "trout": 0.3, "pike": 0.2}[kind],
                        "cx": round(cx, 2), "cy": round(cy, 2), "a1": round(a1, 2), "a2": round(a2, 2),
                        "b1": round(b1, 2), "b2": round(b2, 2),
                        "w1": round(rng.uniform(0.035, 0.07) * sp * rng.choice((1, -1)), 4),
                        "w2": round(rng.uniform(0.08, 0.15) * sp * rng.choice((1, -1)), 4),
                        "p1": round(rng.uniform(0, 6.28), 3), "p2": round(rng.uniform(0, 6.28), 3)})
        # the golden char: one fish, quick, around for a while in the middle of the game
        t0 = rng.uniform(0.3, 0.5) * self.t_end
        room = R - 2.5
        sch.append({"kind": "char", "deep": False, "n": 1, "rate": 0.45, "cx": 0.0, "cy": 0.0,
                    "a1": round(room * 0.6, 2), "a2": round(room * 0.3, 2), "b1": round(room * 0.55, 2), "b2": round(room * 0.3, 2),
                    "w1": round(rng.uniform(0.12, 0.16), 4), "w2": round(-rng.uniform(0.2, 0.28), 4),
                    "p1": round(rng.uniform(0, 6.28), 3), "p2": round(rng.uniform(0, 6.28), 3),
                    "t0": round(t0, 1), "t1": round(t0 + rng.uniform(40, 55), 1)})
        # 🐠 the trout run: a big shoal sweeps through for the last stretch, a chance for anyone behind to catch up
        t0 = self.t_end - RUN_SECS
        room = R - 2.0
        sch.append({"kind": "trout", "deep": False, "n": 14, "rate": 0.55, "cx": 0.0, "cy": 0.0,
                    "a1": round(room * 0.45, 2), "a2": round(room * 0.25, 2), "b1": round(room * 0.45, 2), "b2": round(room * 0.25, 2),
                    "w1": round(rng.uniform(0.07, 0.1) * rng.choice((1, -1)), 4), "w2": round(rng.uniform(0.12, 0.18) * rng.choice((1, -1)), 4),
                    "p1": round(rng.uniform(0, 6.28), 3), "p2": round(rng.uniform(0, 6.28), 3),
                    "t0": round(t0, 1), "t1": round(self.t_end - 2, 1), "run": True})
        # #2159.1 the old muskie: turns up a little after halfway, tours a few holes, then takes one
        t0 = rng.uniform(0.5, 0.62) * self.t_end
        sch.append({"kind": "muskie", "deep": True, "n": 1, "rate": 0.9, "cx": 0.0, "cy": 0.0, "a1": 4.0, "a2": 2.0, "b1": 4.0, "b2": 2.0,
                    "w1": 0.09, "w2": -0.15, "p1": round(rng.uniform(0, 6.28), 3), "p2": round(rng.uniform(0, 6.28), 3),
                    "t0": round(t0, 1), "t1": round(t0 + 45, 1), "rare": True})
        # #2159.18 the mystery fish, for the last half minute
        t0 = self.t_end - MYSTERY_SECS
        room = R - 2.5
        sch.append({"kind": "mystery", "deep": False, "n": 1, "rate": 0.5, "cx": 0.0, "cy": 0.0,
                    "a1": round(room * 0.5, 2), "a2": round(room * 0.3, 2), "b1": round(room * 0.5, 2), "b2": round(room * 0.3, 2),
                    "w1": round(rng.uniform(0.15, 0.2), 4), "w2": round(-rng.uniform(0.22, 0.3), 4),
                    "p1": round(rng.uniform(0, 6.28), 3), "p2": round(rng.uniform(0, 6.28), 3),
                    "t0": round(t0, 1), "t1": round(self.t_end - 1, 1)})
        self.schools = sch

    def on_restore(self, shift):
        self.t_start += shift

    def players(self):
        return [self.room.players[i] for i in self.seats if i in self.room.players]

    def present(self):
        return [p for p in self.players() if not p.eliminated]

    def seat(self, p):
        return self.seats.index(p.id) if p.id in self.seats else None

    # -- events

    def plan_bite(self, p, t0):
        """When the next bite comes at the line's hole, from t0 on (thinning against the moving schools)."""
        h = self.holes[p.g.line["h"]]
        rng = self.rng
        t = t0
        depth = getattr(p.g, "depth", "mid")
        lure = getattr(p.g, "lure", "plain")
        while t < min(self.t_end, t0 + 45):
            lam, _ = bite_rate(self.schools, h["x"], h["y"], t, depth, lure, self.current)
            if lam > 0 and rng.random() < 1 - math.exp(-lam * BITE_STEP):
                return round(t + rng.uniform(0, BITE_STEP), 3)
            t += BITE_STEP
        return round(t, 3)          # nothing yet: look again then

    def schedule(self):
        """Point the room's deadline at the next thing that happens."""
        now = self.T()
        late = now >= self.t_end
        ts = [self.t_end + OVERTIME if self.fighting_on(now) else self.t_end]
        if now < 0:
            ts.append(0.0)
        for p in self.present():
            g = p.g
            ln = g.line
            if late and ln["st"] != "fight":
                continue
            if ln["st"] == "wait":
                ts.append(ln["bite_at"])
            elif ln["st"] == "bite":
                ts.append(ln["until"])
            elif ln["st"] == "fight":
                ts.append(ln["next"])
            elif ln["st"] == "retie":
                ts.append(ln["until"])
            if p.bot and g.act_at is not None:
                ts.append(g.act_at)
        if not late:
            mk = self.muskie()
            if mk and not mk.get("path"):
                ts.append(mk["t0"])
            if getattr(self, "s", {}).get("bait") and self.tin_at < self.t_end:
                ts.append(self.tin_at)
        self.room.deadline = self.real(max(min(ts), now))

    def on_timeout(self):
        r = self.room
        if r.phase != "playing":
            return
        # jump the game's clock to the event (the live ticker is late, never early; simulate.py calls straight away)
        due = r.deadline - self.t_start + self.skew if r.deadline else self.T()
        if due > self.T():
            self.skew += due - self.T()
        self.advance(self.T())
        if r.phase == "playing":
            self.schedule()

    def muskie(self):
        return next((s for s in getattr(self, "schools", []) if s.get("rare")), None)

    def tour(self, now):
        """#2159.1: when the muskie arrives it picks a tour of open holes: two or three to circle, then one to bite at."""
        mk = self.muskie()
        if not mk or mk.get("path") or now < mk["t0"]:
            return
        open_ = [h for h in self.holes if not h.get("frozen") and h["at"] <= now]
        self.rng.shuffle(open_)
        if len(open_) < 2:
            open_ = open_ + [{"x": round(5 * math.cos(a), 2), "y": round(5 * math.sin(a), 2)} for a in (0.5, 2.6, 4.4)]
        stops = open_[:4]
        path, t = [], mk["t0"]
        for h in stops:
            path.append([h["x"], h["y"], round(t, 2)])
            t += 7.0
        mk["path"] = path
        mk["bite_from"] = path[-1][2]
        mk["t1"] = round(path[-1][2] + 25, 1)
        self.room.add_log("🐊 The old muskie is cruising under the holes… it will pick one.", "big")
        for p in self.present():               # lines already waiting: work their next bite out again
            if p.g.line["st"] == "wait":
                p.g.line["bite_at"] = self.plan_bite(p, now)

    def tins_tick(self, now):
        if not self.s.get("bait") or now < self.tin_at:
            return
        self.tin_at = now + TIN_EVERY
        if len(self.tins) >= TIN_MAX:
            return
        for _ in range(20):
            a, d = self.rng.uniform(0, 6.28), self.rng.uniform(2, R - 2)
            x, y = d * math.cos(a), d * math.sin(a)
            if all(math.hypot(h["x"] - x, h["y"] - y) > 1.5 for h in self.holes if not h.get("frozen")):
                self.tin_id += 1
                self.tins.append({"id": self.tin_id, "x": round(x, 2), "y": round(y, 2)})
                return

    def in_deep(self, h):
        return math.hypot(h["x"] - self.deep["x"], h["y"] - self.deep["y"]) <= self.deep["r"]

    def fighting_on(self, now):
        """The horn has gone, but somebody still has a fish on (and a few seconds to land it)."""
        return self.t_end <= now < self.t_end + OVERTIME and any(o.g.line["st"] == "fight" for o in self.present())

    def advance(self, now):
        if now >= self.t_end:
            # A late server tick must still count a landing before the cutoff.
            cutoff = self.t_end + OVERTIME
            for p in self.present():
                if p.g.line["st"] == "fight":
                    self.fight_tick(p, min(now, cutoff))
                    if now >= cutoff and p.g.line["st"] == "fight":
                        self.end_fight(p, "escape", cutoff)
                if p.g.line["st"] != "fight":
                    p.g.line = {"st": "idle"}
                    p.g.act_at = None
            if not self.fighting_on(now):
                self.finish_pond()
            return
        self.tour(now)
        self.tins_tick(now)
        for p in self.present():
            g, ln = p.g, p.g.line
            if ln["st"] == "wait" and now >= ln["bite_at"]:
                h = self.holes[ln["h"]]
                lam, parts = bite_rate(self.schools, h["x"], h["y"], ln["bite_at"], getattr(g, "depth", "mid"),
                                       getattr(g, "lure", "plain"), self.current)
                if lam <= 0:
                    ln["bite_at"] = self.plan_bite(p, now)
                    continue
                k = self.rng.choices(range(len(parts)), weights=parts)[0]
                kind = self.schools[k]["kind"]
                weight = round(self.rng.uniform(*FISH[kind]["weight"]), 1)
                deepw = self.in_deep(h)
                if deepw:
                    weight = round(weight * DEEP_W, 1)
                g.line = {"st": "bite", "h": ln["h"], "kind": kind, "school": k, "weight": weight,
                          "at": round(now, 3), "until": round(now + WINDOW, 3)}
                if deepw:
                    g.line["deepw"] = True
                if getattr(g, "bait", None) is not None:
                    g.bait = max(0, g.bait - 1)          # #2159.14 a strike takes the bait, hooked or not
                if p.bot:
                    mu, sd = BOT_HOOK.get(p.bot, BOT_HOOK["normal"])
                    rt = random.gauss(mu, sd)
                    g.hook_ok = rt < WINDOW - 0.05
                    g.act_at = now + max(0.12, rt) if g.hook_ok else None
            elif ln["st"] == "bite" and now >= ln["until"]:
                self.room.add_log(f"💨 {p.name} was too slow: the {FISH[ln['kind']]['name']} got away.", "info")
                event_id = self.record_event(p, "missed strike", ln, ln["until"])
                g.last = {"what": "escape", "kind": ln["kind"], "id": -event_id}
                g.miss_run = getattr(g, "miss_run", 0) + 1
                self.back_in(p, now, MISS_REST)
            elif ln["st"] == "fight" and now >= ln["next"]:
                self.fight_tick(p, now)
            elif ln["st"] == "retie" and now >= ln["until"]:
                if getattr(g, "bait", None) == 0:
                    g.line = {"st": "idle"}        # #2159.14 out of bait: the line stays out
                    continue
                g.line = {"st": "wait", "h": ln["h"], "since": round(now, 3)}
                g.line["bite_at"] = self.plan_bite(p, now)

    def back_in(self, p, now, rest):
        h = p.g.line.get("h")
        if h is None:
            p.g.line = {"st": "idle"}
            return
        p.g.line = {"st": "retie", "h": h, "until": round(now + rest, 3)}
        if p.bot:
            p.g.act_at = now + rest + random.uniform(0.5, 1.5)

    def fight_tick(self, p, now):
        """Bring a fight up to `now`: settle it if it's over, else find its next moment."""
        ln = p.g.line
        el = now - ln["t0"]
        pos, tau, out, at = fight_state(ln, el)
        ln["p"], ln["tau"] = round(pos, 3), round(tau, 3)
        if out:
            return self.end_fight(p, out, ln["t0"] + at)
        # the next moment: a lunge starts or ends, or (if the reel stays as it is) a snap / a landing
        reel = len(ln["toggles"]) % 2 == 1
        _, seg_end = lunging(ln, el)
        horizon = min(seg_end, FIGHT_MAX)
        probe = dict(ln, toggles=list(ln["toggles"]))
        _, _, out2, at2 = fight_state(probe, horizon + FIGHT_DT)
        nxt = at2 if out2 else horizon
        ln["next"] = round(ln["t0"] + max(nxt, el + FIGHT_DT), 3)
        ln["reel"] = reel

    def end_fight(self, p, out, at):
        ln, g = p.g.line, p.g
        fish = FISH[ln["kind"]]
        nm = p.name
        when = self.real(at) + 0.05
        if out == "land":
            if ln["kind"] in ("char", "muskie", "mystery") and not self.schools[ln["school"]].get("gone"):
                if ln["kind"] == "char" and self.char_by is None:
                    self.char_by = p.id
                self.schools[ln["school"]]["gone"] = True
                # there is only one of it: anyone else who had hold of it has lost it
                for o in self.present():
                    ol = o.g.line
                    if o is not p and ol["st"] in ("bite", "fight") and ol["school"] == ln["school"]:
                        self.room.add_log(f"💨 {nm} got to the {fish['name']} first: {o.name}'s line goes slack.", "info")
                        o.g.last = {"what": "escape", "kind": ol["kind"], "id": -self.record_event(o, "taken by a rival", ol, at)}
                        self.back_in(o, at, MISS_REST)
            g.miss_run = 0
            event_id = self.record_event(p, "landed", ln, at)
            base = fish["pts"]
            extras = []
            if ln["kind"] == "mystery":
                base = ln.get("mpts") or self.rng.choice(MYSTERY_PTS)
                extras.append(f"❓ it was worth {base}")
            pts = base
            if ln.get("deepw"):
                pts = int(round(base * DEEP_PTS))
                extras.append("🕳️ deep hole ×1.5")
            if self.s.get("release") and ln.get("tau", 1) <= GENTLE_TAU:
                b = int(round(base * GENTLE_FRAC))
                pts += b
                extras.append(f"🫧 gently released +{b}")
            if ln.get("dbl"):
                pts += DOUBLE_BONUS
                extras.append(f"👯 double header +{DOUBLE_BONUS}")
            g.points += pts
            g.catches.append({"id": event_id, "kind": ln["kind"], "pts": pts, "h": ln["h"]})
            g.biggest = max(g.biggest, pts)
            w = ln.get("weight", 0)
            if not g.heavy or w > g.heavy["weight"]:
                g.heavy = {"kind": ln["kind"], "weight": w}
            self.room.add_log(f"{fish['icon']} {nm} lands a {fish['name']}! +{pts}" + (f" ({', '.join(extras)})" if extras else ""),
                              "big" if pts >= 60 else "info")
            # #2159.6 three different species: a mixed-bag bonus, once
            if ln["kind"] not in g.kinds:
                g.kinds.append(ln["kind"])
            if len(g.kinds) >= 3 and not g.mixed:
                g.mixed = True
                g.points += MIXED_BONUS
                self.moment(f"🎨 {nm}: three different species! Mixed bag +{MIXED_BONUS}", "good", "good", to=p.id, at=when)
                self.room.add_log(f"🎨 {nm} has a mixed bag (3 species): +{MIXED_BONUS}", "info")
            # #2159.5 an upgrade for every few fish
            if at < self.t_end and len(g.catches) % UPGRADE_EVERY == 0 and sum(g.ups.values()) + g.tokens < 2 * UPGRADE_MAX:
                g.tokens += 1
                if not p.bot:
                    self.moment("🛠 Upgrade ready: faster reel or a stronger line (the 🛠 button)", "cool", None, to=p.id, at=when)
            self.pond_goal(at, when)
            if ln["kind"] == "muskie":
                self.moment(f"🐊 {nm} lands the OLD MUSKIE: +{pts}!", "gold", "fanfare", at=when)
            if ln["kind"] == "mystery":
                self.moment(f"❓ {nm}'s mystery fish was worth {base}!", "gold" if base >= 80 else "good", "good", at=when)
            if ln["kind"] == "pike":
                self.award(p, "pike", at=when)
                self.moment(f"🦈 {nm} lands a PIKE: +60!", "good", "good", at=when)
            if ln["kind"] == "char":
                self.award(p, "char", at=when)
                self.moment(f"✨ {nm} lands the GOLDEN CHAR: +150!", "gold", "fanfare", at=when)
            if len(g.catches) == 8:
                self.award(p, "creel", at=when)
                self.moment(f"🧺 {nm} has a full creel: 8 fish!", "cool", "good", at=when)
            g.last = {"what": "land", "kind": ln["kind"], "id": event_id}
        else:
            g.miss_run = getattr(g, "miss_run", 0) + 1
            self.closest(p, ln, at)
        if out == "land":
            pass
        elif out == "snap":
            self.room.add_log(f"💥 {nm}'s line snaps: the {fish['name']} is gone.", "info")
            event_id = self.record_event(p, "line snapped", ln, at)
            g.last = {"what": "snap", "kind": ln["kind"], "id": -event_id}
        else:
            self.room.add_log(f"💨 The {fish['name']} wriggles off {nm}'s hook.", "info")
            event_id = self.record_event(p, "escaped", ln, at)
            g.last = {"what": "escape", "kind": ln["kind"], "id": -event_id}
        self.back_in(p, at, RETIE)

    def closest(self, p, ln, at):
        """#2159.20: remember the escape that came closest to the hole, to replay at the end."""
        frac = ln.get("p", 0) / max(0.1, ln.get("L", FISH[ln["kind"]]["L"]))
        if frac < 0.3 or (self.close and frac <= self.close["frac"]):
            return
        self.close = {"pid": p.id, "kind": ln["kind"], "frac": round(frac, 3), "segs": ln["segs"], "toggles": list(ln["toggles"]),
                      "at": round(at - ln["t0"], 2), "L": ln.get("L"), "rv": ln.get("rv", 1.0), "km": ln.get("km", 1.0),
                      "left": round(max(0.0, ln.get("L", FISH[ln["kind"]]["L"]) - ln.get("p", 0)), 2)}

    def pond_goal(self, at, when):
        """#2159.11: the pond-wide goal; when everyone's points together reach it, everyone gets a bonus."""
        gl = self.goal
        if not gl["target"] or gl["done"]:
            return
        gl["got"] = sum(o.g.points for o in self.players())
        if gl["got"] >= gl["target"]:
            gl["done"] = True
            for o in self.present():
                o.g.points += 25
            self.moment(f"🤝 Pond goal reached ({gl['target']})! Everyone gets +25", "good", "fanfare", at=when)
            self.room.add_log("🤝 The pond goal is reached: +25 each.", "big")

    def record_event(self, p, result, line, at):
        """Keep a public round log entry without changing catch scoring or counts."""
        self.catch_id += 1
        hole = self.holes[line["h"]]
        low, high = FISH[line["kind"]]["weight"]
        weight = line.get("weight", round((low + high) / 2, 1))
        history = getattr(p.g, "history", None)
        if not isinstance(history, list):
            p.g.history = history = []
        history.append({"id": self.catch_id, "at": round(at, 1), "kind": line["kind"], "weight": weight,
                        "x": round(hole["x"], 1), "y": round(hole["y"], 1), "result": result})
        return self.catch_id

    def finish_pond(self):
        r = self.room
        here = self.present()
        if not here:
            return r.finish(None, "Everyone left.")
        ranked = sorted(here, key=lambda o: (o.g.points, o.g.biggest, len(o.g.catches)), reverse=True)
        top = ranked[0]
        tied = [o for o in ranked if (o.g.points, o.g.biggest, len(o.g.catches)) == (top.g.points, top.g.biggest, len(top.g.catches))]
        r.add_log("📯 Lines up! " + ", ".join(f"{o.name} {o.g.points}" for o in ranked) + ".", "big")
        hv = [o for o in ranked if getattr(o.g, "heavy", None)]
        if hv:
            b = max(hv, key=lambda o: o.g.heavy["weight"])
            r.add_log(f"⚖️ Biggest catch: {b.name}'s {b.g.heavy['weight']:.1f} lb {FISH[b.g.heavy['kind']]['name']}.", "info")
        if len(tied) > 1:
            return r.finish(None, f"🤝 A tie on {top.g.points} points between {' & '.join(o.name for o in tied)}.", draw=True)
        n = len(top.g.catches)
        return r.finish(top, f"🏆 {top.name} wins Frozen Pond with {top.g.points} points ({n} fish)!")

    # -- actions

    def act(self, p, a):
        if p.id not in self.seats or p.eliminated:
            raise GameError("You're watching this one.")
        now = self.T()
        if now < 0:
            raise GameError("Wait for the horn!")
        if now >= self.t_end and not (a.get("type") == "reel" and p.g.line["st"] == "fight" and self.fighting_on(now)):
            raise GameError("Time's up.")
        self.advance(now)
        if self.room.phase != "playing":
            return
        kind = a.get("type")
        if kind == "drill":
            self.drill(p, a.get("x"), a.get("y"), now)
        elif kind == "drop":
            self.drop(p, a.get("hole"), now)
        elif kind == "hook":
            self.hook(p, now)
        elif kind == "reel":
            self.reel(p, a.get("on"), now)
        elif kind == "depth":
            self.set_depth(p, a.get("depth"), now)
        elif kind == "lure":
            self.set_lure(p, a.get("lure"), now)
        elif kind == "upgrade":
            self.upgrade(p, a.get("what"))
        elif kind == "bobber":
            b = a.get("bobber")
            if b not in BOBBERS:
                raise GameError("Bad bobber.")
            p.g.bobber = b
        elif kind == "lift":
            if p.g.line["st"] in ("fight", "bite"):
                raise GameError("You've got a fish on!")
            p.g.line = {"st": "idle"}
        else:
            raise GameError("Unknown action.")
        self.schedule()

    def drill(self, p, x, y, now):
        if not all(isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v) for v in (x, y)):
            raise GameError("Bad spot.")
        if math.hypot(x, y) > R - 0.8:
            raise GameError("Too close to the shore.")
        i = self.seat(p)
        mine = [k for k, h in enumerate(self.holes) if h["o"] == i and not h.get("frozen")]
        if any(self.holes[k]["at"] > now for k in mine):
            raise GameError("Finish drilling the first one.")
        if p.g.line["st"] in ("bite", "fight"):
            raise GameError("You've got a fish on!")
        if any(math.hypot(h["x"] - x, h["y"] - y) < HOLE_GAP for h in self.holes if not h.get("frozen")):
            raise GameError("Too close to another hole.")
        if len(mine) >= HOLES:
            # #1079: at the cap, your oldest hole that your line isn't in freezes over to make room
            cur = p.g.line.get("h") if p.g.line["st"] != "idle" else None
            spare = [k for k in mine if k != cur]
            if not spare:
                raise GameError(f"You have {HOLES} holes already.")
            self.holes[spare[0]]["frozen"] = True
            if p.g.line.get("h") == spare[0]:
                p.g.line = {"st": "idle"}
        self.holes.append({"x": round(float(x), 2), "y": round(float(y), 2), "o": i, "at": round(now + DRILL, 2)})
        k = len(self.holes) - 1
        for tn in list(self.tins):           # #2159.14 drilling by a bait tin picks it up
            if math.hypot(tn["x"] - x, tn["y"] - y) <= TIN_REACH:
                self.tins.remove(tn)
                if getattr(p.g, "bait", None) is not None:
                    p.g.bait += BAIT_TIN
                    self.room.add_log(f"🪱 {p.name} finds a bait tin: +{BAIT_TIN} bait.", "info")
        if getattr(p.g, "bait", None) == 0:
            return
        if p.g.line["st"] == "idle":
            # the line goes in as soon as the hole is through
            p.g.line = {"st": "retie", "h": k, "until": round(now + DRILL, 3)}

    def drop(self, p, k, now):
        if not isinstance(k, int) or isinstance(k, bool) or not 0 <= k < len(self.holes):
            raise GameError("Bad hole.")
        h = self.holes[k]
        if h["o"] != self.seat(p):
            raise GameError("That's someone else's hole.")
        if h.get("frozen"):
            raise GameError("That hole has frozen over.")
        if h["at"] > now + 0.05:
            raise GameError("Still drilling.")
        if p.g.line["st"] in ("bite", "fight"):
            raise GameError("You've got a fish on!")
        if p.g.line.get("h") == k and p.g.line["st"] == "wait":
            return
        if getattr(p.g, "bait", None) == 0:
            raise GameError("Out of bait: drill a hole by a 🪱 bait tin.")
        p.g.line = {"st": "wait", "h": k, "since": round(now, 3)}
        p.g.line["bite_at"] = self.plan_bite(p, now + 0.6)

    def set_depth(self, p, depth, now):
        if depth not in DEPTHS:
            raise GameError("Bad depth.")
        if depth == getattr(p.g, "depth", "mid"):
            return
        p.g.depth = depth
        ln = p.g.line
        if ln["st"] == "wait":                    # the lure moves: the next bite is worked out again from here
            ln["since"] = round(now, 3)
            ln["bite_at"] = self.plan_bite(p, now + 0.6)

    def set_lure(self, p, lure, now):
        if lure not in LURES:
            raise GameError("Bad lure.")
        if p.g.line["st"] in ("bite", "fight"):
            raise GameError("You've got a fish on!")
        if lure == getattr(p.g, "lure", "plain"):
            return
        p.g.lure = lure
        ln = p.g.line
        if ln["st"] == "wait":
            ln["since"] = round(now, 3)
            ln["bite_at"] = self.plan_bite(p, now + 0.8)

    def upgrade(self, p, what):
        g = p.g
        if what not in ("reel", "line"):
            raise GameError("Bad upgrade.")
        if g.tokens <= 0:
            raise GameError(f"Land {UPGRADE_EVERY} fish for an upgrade.")
        if g.ups[what] >= UPGRADE_MAX:
            raise GameError("That's as good as it gets.")
        g.tokens -= 1
        g.ups[what] += 1
        self.room.add_log(f"🛠 {p.name} fits a {'faster reel' if what == 'reel' else 'stronger line'}.", "info")

    def rhythm(self, kind, rng):
        """#2159.9: each species fights its own way (rest, pull) pairs; the first rest is short (it's stunned)."""
        fish = FISH[kind]
        segs, tot, n = [], 0.0, 0
        while tot < FIGHT_MAX:
            rest = rng.uniform(*fish["rest"])
            pull = rng.uniform(*fish["pull"])
            if kind == "perch":                 # quick little darts
                rest, pull = rest * 0.75, pull * 0.7
            elif kind == "pike" and n % 3 == 2:  # every third run is a long one, then it sulks
                pull, rest = pull * 1.6, rest * 1.3
            elif kind == "char" and n % 2 == 1:  # a double lunge: a breath, then it goes again
                segs += [[round(0.35, 2), False], [round(pull * 0.8, 2), True]]
                tot += 0.35 + pull * 0.8
            elif kind == "muskie":               # long heavy runs, long sulks
                rest = rest * 1.1
            elif kind == "mystery":
                rest, pull = rng.uniform(0.5, 2.2), rng.uniform(0.4, 1.8)
            if not segs:
                rest *= 0.6
            segs += [[round(rest, 2), False], [round(pull, 2), True]]
            tot += rest + pull
            n += 1
        return segs

    def hook(self, p, now):
        ln = p.g.line
        if ln["st"] != "bite":
            raise GameError("Nothing's biting yet.")
        rng = self.rng
        fish = FISH[ln["kind"]]
        segs = self.rhythm(ln["kind"], rng)
        ups = getattr(p.g, "ups", {"reel": 0, "line": 0})
        km = (1 - UPGRADE_LINE * ups["line"]) * (DEEP_K if ln.get("deepw") else 1.0)
        p.g.line = {"st": "fight", "h": ln["h"], "kind": ln["kind"], "school": ln["school"], "t0": round(now, 3),
                    "segs": segs, "toggles": [], "p": 0.0, "tau": 0.0, "L": fish["L"], "k": round(fish["k"] * km, 3), "reel": False,
                    "weight": ln.get("weight"), "rv": round(1 + UPGRADE_REEL * ups["reel"], 3), "km": round(km, 3)}
        if ln.get("deepw"):
            p.g.line["deepw"] = True
        if ln["kind"] == "mystery":
            p.g.line["mpts"] = rng.choice(MYSTERY_PTS)
        # #2159.16 a double header: two anglers hook up within a moment of each other
        lh = self.last_hook
        if lh and lh[0] != p.id and now - lh[1] <= DOUBLE_SECS:
            o = self.room.players.get(lh[0])
            if o and o.g.line.get("st") == "fight":
                o.g.line["dbl"] = True
                p.g.line["dbl"] = True
                self.moment(f"👯 Double header! {o.name} and {p.name} both have one on: +{DOUBLE_BONUS} each if landed", "cool", "good")
        self.last_hook = (p.id, now)
        self.fight_tick(p, now)
        if p.bot:
            p.g.act_at = now + BOT_LAG.get(p.bot, 0.26)

    def reel(self, p, on, now):
        if not isinstance(on, bool):
            raise GameError("Bad reel.")
        ln = p.g.line
        if ln["st"] != "fight":
            return          # a late release after the fish is landed or gone: nothing to do
        step = int((now - ln["t0"]) / FIGHT_DT + 1e-9)
        cur = len(ln["toggles"]) % 2 == 1
        if on == cur:
            return
        if ln["toggles"] and step < ln["toggles"][-1]:
            step = ln["toggles"][-1]
        ln["toggles"].append(step)
        self.fight_tick(p, now)

    def on_leave(self, p):
        r = self.room
        p.eliminated = True
        r.add_log(f"{p.name} left the ice.")
        i = self.seat(p)
        for h in self.holes:          # their holes freeze over, so the good ice is free again
            if h["o"] == i:
                h["frozen"] = True
        left = r.contenders()
        if len(left) == 1 and r.phase == "playing":
            return r.finish(left[0], f"🏳️ Everyone else left — {left[0].name} wins!")
        if not left:
            return r.finish(None, "Everyone left.")
        self.schedule()

    # -- bots: drill where the shadows (or the bubbles) drift, hook with a human's reactions, reel when the fish rests

    def bot_ready(self):
        now = self.T()
        if now < 0 or (now >= self.t_end and not self.fighting_on(now)):
            return False
        return any(o.bot and o.g.act_at is not None and now >= o.g.act_at
                   and (now < self.t_end or o.g.line["st"] == "fight") for o in self.present())

    def bot_tick(self):
        now = self.T()
        self.advance(now)
        if self.room.phase != "playing":
            return
        for o in self.present():
            if now >= self.t_end and o.g.line["st"] != "fight":
                continue
            if o.bot and o.g.act_at is not None and now >= o.g.act_at:
                o.g.act_at = None
                self.bot_step(o, now)
                if o.g.act_at is not None and o.g.act_at <= now:
                    o.g.act_at = now + 0.3
        self.schedule()

    def squall(self, t):
        return any(a <= t < b for a, b in self.squalls)

    def spot_value(self, x, y, t0, level):
        """How good a spot looks over the next while (from what a person could see: shadows, bubbles)."""
        tot = 0.0
        ahead = (0, 4, 8, 12, 16) if level == "hard" else (0, 5) if level == "normal" else (0,)
        for dt in ahead:
            lam, _ = bite_rate(self.schools, x, y, t0 + dt)
            tot += lam
        return tot / len(ahead)

    def best_spot(self, o, now, level):
        rng = random
        if level == "easy" or self.squall(now):
            for _ in range(30):
                a, r = rng.uniform(0, 6.28), rng.uniform(1, R - 1.5)
                x, y = r * math.cos(a), r * math.sin(a)
                if all(math.hypot(h["x"] - x, h["y"] - y) >= HOLE_GAP for h in self.holes if not h.get("frozen")):
                    return x, y
            return None
        best, bv = None, -1
        lead = 10 if level == "hard" else 5
        i = self.seat(o)
        others = [h for h in self.holes if not h.get("frozen") and h["o"] != i]
        for s in self.schools:
            if not school_live(s, now + lead):
                continue
            sx, sy = school_pos(s, now + lead)
            for _ in range(5):
                x, y = sx + rng.gauss(0, 1.2), sy + rng.gauss(0, 1.2)
                if math.hypot(x, y) > R - 1.2 or any(math.hypot(h["x"] - x, h["y"] - y) < HOLE_GAP for h in self.holes if not h.get("frozen")):
                    continue
                # #1091: the char and the trout run are worth chasing; a spot crowded by other anglers' holes is not
                v = self.spot_value(x, y, now + 2, level) * (FISH[s["kind"]]["pts"] / 25) ** (0.5 if level == "hard" else 0.3)
                v /= 1 + 0.5 * sum(1 for h in others if math.hypot(h["x"] - x, h["y"] - y) < 3.0)
                if v > bv:
                    best, bv = (x, y), v
        return best

    def bot_depth(self, o, k, now, level):
        """Normal and hard bots jig at the depth of the schools nearest their line."""
        if level == "easy":
            return
        h = self.holes[k]
        tot = {d: bite_rate(self.schools, h["x"], h["y"], now, d)[0] for d in DEPTHS}
        want = max(DEPTHS, key=lambda d: tot[d])
        if want != getattr(o.g, "depth", "mid"):
            self.set_depth(o, want, now)
        if level == "hard":                    # #2159.4 hard bots also pick the lure for the fish about
            val = {}
            for lu in LURES:
                _, parts = bite_rate(self.schools, h["x"], h["y"], now, want, lu, self.current)
                val[lu] = sum(v * FISH[self.schools[j]["kind"]]["pts"] for j, v in enumerate(parts))
            best = max(LURES, key=lambda lu: val[lu])
            if val[best] > 1.15 * val.get(getattr(o.g, "lure", "plain"), 0) and best != getattr(o.g, "lure", "plain"):
                self.set_lure(o, best, now)

    def bot_step(self, o, now):
        g, ln = o.g, o.g.line
        level = o.bot or "normal"
        i = self.seat(o)
        if ln["st"] == "bite":
            if g.hook_ok:
                self.hook(o, now)
            return
        if ln["st"] == "fight":
            el = now - ln["t0"]
            lag = BOT_LAG.get(level, 0.26)
            lunge, seg_end = lunging(ln, max(0.0, el - lag))
            want = not lunge and ln["tau"] < 0.75
            if lunge and random.random() < BOT_FORGET.get(level, 0.0):
                want = True        # gets greedy and keeps reeling into the lunge
            cur = len(ln["toggles"]) % 2 == 1
            if want != cur:
                self.reel(o, want, now)
            ln = o.g.line
            if ln.get("st") == "fight":
                g.act_at = ln["t0"] + seg_end + lag
            return
        mine = [k for k, h in enumerate(self.holes) if h["o"] == i and not h.get("frozen")]
        drilling = any(self.holes[k]["at"] > now for k in mine)
        if getattr(g, "tokens", 0) > 0:        # #2159.5 bots fit upgrades, reel first
            what = "reel" if g.ups["reel"] <= g.ups["line"] and g.ups["reel"] < UPGRADE_MAX else "line"
            try:
                self.upgrade(o, what)
            except GameError:
                g.tokens = 0
        if getattr(g, "bait", None) == 0:      # #2159.14 out of bait: go for the nearest tin
            if self.tins and not drilling:
                my = [self.holes[k] for k in mine] or [{"x": 0, "y": 0}]
                tn = min(self.tins, key=lambda t: min(math.hypot(t["x"] - h["x"], t["y"] - h["y"]) for h in my))
                for dx, dy in ((0, 0), (0.8, 0), (-0.8, 0), (0, 0.8), (0, -0.8)):
                    try:
                        self.drill(o, tn["x"] + dx, tn["y"] + dy, now)
                        break
                    except GameError:
                        continue
            g.act_at = now + DRILL + random.uniform(0.5, 1.5)
            return
        # where to fish: the best of my ready holes right now
        ready = [k for k in mine if self.holes[k]["at"] <= now]
        vals = {k: self.spot_value(self.holes[k]["x"], self.holes[k]["y"], now, level) for k in ready}
        cur = ln.get("h") if ln["st"] in ("wait", "retie") else None
        best = max(ready, key=lambda k: vals[k]) if ready else None
        # drill another hole when there's room and the current spots look thin; normal and hard bots also move on
        # from a dead spot once all three holes are cut (the oldest spare one freezes over)
        thin = not ready or vals[best] < (0.12 if level == "hard" else 0.08)
        room = len(mine) < HOLES or (level != "easy" and thin and now - getattr(g, "moved_at", -99) > 12)
        if room and not drilling and (thin or (len(mine) < 2 and level != "easy")):
            if len(mine) >= HOLES:
                g.moved_at = now
            spot = self.best_spot(o, now, level)
            if spot:
                try:
                    self.drill(o, spot[0], spot[1], now)
                except GameError:
                    pass
                g.act_at = now + DRILL + random.uniform(0.3, 1.0)
                return
        if best is not None and (cur is None or (level != "easy" and vals[best] > 1.6 * vals.get(cur, 0) + 0.02 and best != cur)):
            self.drop(o, best, now)
            cur = best
        if cur is not None and o.g.line["st"] in ("wait", "retie"):
            self.bot_depth(o, cur, now, level)
        g.act_at = now + random.uniform(3.0, 6.0) * (1.4 if level == "easy" else 1.0)

    # -- view

    def nudge(self, p, now):
        """#2159.15: a quiet hole (long wait, or two misses in a row) gets a hint: which way the nearest fish are."""
        g, ln = p.g, p.g.line
        if ln["st"] != "wait" or self.squall(now):
            return None
        if now - ln.get("since", now) < NUDGE_AFTER and getattr(g, "miss_run", 0) < 2:
            return None
        h = self.holes[ln["h"]]
        best, bd = None, 1e9
        for s in self.schools:
            if not school_live(s, now) or now < s.get("bite_from", -1e9):
                continue
            sx, sy = school_pos(s, now)
            d = math.hypot(sx - h["x"], sy - h["y"])
            if BITE_SIGMA < d < bd:
                best, bd = (sx, sy), d
        if not best:
            return None
        return {"h": ln["h"], "a": round(math.atan2(best[1] - h["y"], best[0] - h["x"]), 2), "d": round(bd, 1)}

    def meta(self, p):
        if not hasattr(p.g, "points"):
            return ""
        return f"{p.g.points} pts · {len(p.g.catches)} 🐟"

    def final_scores(self):
        return {o.id: o.g.points for o in self.players()}

    def view(self, p):
        now = self.T()
        anglers = {}
        for o in self.players():
            g = o.g
            ln = dict(g.line)
            if ln.get("st") == "wait":
                ln.pop("bite_at", None)          # nobody gets to know when the bite comes
            if ln.get("st") == "fight":
                ln["age"] = round(now - ln["t0"], 3)
            ln.pop("mpts", None)
            anglers[o.id] = {"points": g.points, "catches": g.catches[-12:], "history": getattr(g, "history", [])[-20:],
                             "n": len(g.catches), "line": ln,
                             "last": getattr(g, "last", None), "out": o.eliminated, "seat": self.seat(o),
                             "depth": getattr(g, "depth", "mid"), "lure": getattr(g, "lure", "plain"),
                             "tokens": getattr(g, "tokens", 0), "ups": getattr(g, "ups", {"reel": 0, "line": 0}),
                             "bait": getattr(g, "bait", None), "heavy": getattr(g, "heavy", None),
                             "kinds": getattr(g, "kinds", []), "bobber": getattr(g, "bobber", "red")}
        nudge = None
        if now < self.t_end and p.id in self.seats and not p.eliminated:
            nudge = self.nudge(p, now)
        return {"pond": {
            "seats": self.seats, "me": p.id if p.id in self.seats else None, "t": round(now, 3), "end": self.t_end,
            "overtimeEnd": self.t_end + OVERTIME if self.fighting_on(now) else None,
            "R": R, "holes": self.holes, "schools": self.schools, "squalls": self.squalls, "anglers": anglers,
            "charBy": (self.room.players[self.char_by].name if self.char_by in self.room.players else None),
            "fish": {k: {"pts": v["pts"], "L": v["L"], "k": v["k"], "icon": v["icon"], "name": v["name"]} for k, v in FISH.items()},
            "depths": {"match": DEPTH_MATCH, "miss": DEPTH_MISS},
            "lures": {k: v[1] for k, v in LURES.items()}, "lureFav": {k: v[0] for k, v in LURES.items()},
            "lureF": {"match": LURE_MATCH, "miss": LURE_MISS},
            "deep": self.deep, "current": self.current, "cur": {"sigma": CUR_SIGMA, "boost": CUR_BOOST},
            "tins": self.tins, "goal": self.goal, "nudge": nudge,
            "close": self.close if self.room.phase != "playing" else None,
            "rules": {"release": bool(self.s.get("release")), "bait": bool(self.s.get("bait")), "upEvery": UPGRADE_EVERY,
                      "upMax": UPGRADE_MAX, "mixed": MIXED_BONUS, "dbl": DOUBLE_BONUS, "gentle": GENTLE_TAU},
            "geo": {"sigma": BITE_SIGMA, "holes": HOLES, "gap": HOLE_GAP, "drill": DRILL, "window": WINDOW, "dt": FIGHT_DT, "max": FIGHT_MAX,
                    "reel": REEL_V, "slack": SLACK_V, "take": LUNGE_TAKE, "lreel": LUNGE_REEL},
        }}
