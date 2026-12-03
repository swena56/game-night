"""An automated rail yard puzzle-action game, advanced by the room's real-time frame ticker."""
import copy
import datetime
import random
import time

from .base import Game, GameError

COLS = 5
ROWS = 5
DIRS = ("N", "E", "S", "W")
DELTA = {"N": (0, -1), "E": (1, 0), "S": (0, 1), "W": (-1, 0)}
OPPOSITE = {"N": "S", "E": "W", "S": "N", "W": "E"}
LEFT_OF = {"N": "W", "E": "N", "S": "E", "W": "S"}
RIGHT_OF = {"N": "E", "E": "S", "S": "W", "W": "N"}

DEPOTS = ("Circle", "Diamond", "Triangle", "Square")
EXIT_DEPOTS = {0: 0, 1: 1, 3: 2, 4: 3}
TOOLS = ("track", "sorter", "splitter", "switch", "bridge", "signal")

# (beat_seconds, entries, rocks, inventory_totals)
WAVES = (
    {
        "beat": 1.2,
        "entries": ((2, 0),),
        "rocks": ((2, 4),),
        "budget": {"track": 14, "sorter": 3, "splitter": 1, "switch": 2, "bridge": 0, "signal": 1},
        # (beat_offset, entry_index, target_depot)
        "spawns": (
            (0, 0, 0), (2, 0, 1), (4, 0, 2), (6, 0, 3), (8, 0, 0), (10, 0, 2),
        ),
    },
    {
        "beat": 1.0,
        "entries": ((2, 0),),
        "rocks": ((2, 4), (0, 2), (4, 2)),
        "budget": {"track": 18, "sorter": 4, "splitter": 2, "switch": 2, "bridge": 2, "signal": 2},
        "spawns": (
            (0, 0, 1), (2, 0, 3), (3, 0, 0), (5, 0, 2),
            (6, 0, 1), (8, 0, 0), (9, 0, 3), (11, 0, 2),
        ),
    },
    {
        "beat": 0.9,
        "entries": ((1, 0), (3, 0)),
        "rocks": ((2, 4), (2, 1), (0, 3), (4, 3)),
        "budget": {"track": 22, "sorter": 5, "splitter": 3, "switch": 3, "bridge": 3, "signal": 3},
        "spawns": (
            (0, 0, 3), (0, 1, 0),
            (2, 0, 2), (2, 1, 1),
            (4, 0, 0), (5, 1, 3),
            (6, 0, 1), (6, 1, 2),
            (8, 0, 3), (9, 1, 0),
        ),
    },
)

TOTAL = sum(len(w["spawns"]) for w in WAVES)
PARTY_GOAL = 18

# 🚦 Rush hour (#650): after the three waves the yard keeps going (the two entries of wave 3, faster beats, more
# trains, the odd rockfall) until the third strike. The crew "wins" by getting through the standard three waves.
RUSH_ENTRIES = ((1, 0), (3, 0))
RUSH_MAX_ROCKS = 7
RUSH_HERO = 6           # reach this wave (the third rush wave after the standard yard) for the badge
STALL_WARN = 3          # #1367: a train held this many beats in a row is flagged as stuck
STALL_BEATS = 8         # ... and after this many it is pulled off the yard as a strike (a deadlock never ends a wave)
LOST_BEATS = 40         # #2097: a train still on the yard after this many beats is going round a loop: pulled off
UNDO_DEPTH = 30         # #1377/#2094: build-phase edits the crew can step back through
EXPRESS_DUE = 9         # #2194.16: an express train counts double when it is delivered within this many beats
SANDBOX_PARTS = 99      # #2194.1/#2194.18: practice yard parts
TEST_BEATS = 160        # a dry run gives up after this many beats (a looping yard)
PACE = {"relaxed": 1.4, "normal": 1.0}
WORK_BEATS = 4          # #2194.7: a work crew closes one tile this long, from the second rush wave on
CRASH_FRAMES = 3        # #2194.9: beats kept before a crash for the slow-motion replay


def rush_spec(k, rng, rocks):
    """Rush wave k (1 = the first after wave 3): beats shorten, trains come thicker, and the parts budget grows a
    little so a crew can patch its yard for the new load. `rocks` are the field's rocks so far (kept between waves)."""
    base = WAVES[-1]["budget"]
    budget = {**base, "track": base["track"] + k, "signal": base["signal"] + (k + 1) // 2,
              "bridge": base["bridge"] + k // 3, "splitter": base["splitter"] + k // 3}
    want = 10 + 2 * k
    p_each = min(0.85, 0.45 + 0.07 * k)
    p_tight = min(0.75, 0.15 + 0.1 * k)       # a beat straight after the last one, instead of a breather
    spawns, b = [], 0
    while len(spawns) < want:
        picked = [e for e in range(len(RUSH_ENTRIES)) if rng.random() < p_each] or [rng.randrange(len(RUSH_ENTRIES))]
        for e in picked[:want - len(spawns)]:
            spawns.append((b, e, rng.randrange(4)))
        b += 1 if rng.random() < p_tight else 2
    return {"beat": round(max(0.5, 0.9 - 0.05 * k), 2), "entries": RUSH_ENTRIES, "rocks": tuple(rocks),
            "budget": budget, "spawns": tuple(spawns)}


def routes_open(rocks):
    """True when every entry can still reach every depot cell through rock-free cells (tiles aside)."""
    rocks = set(rocks)
    for start in RUSH_ENTRIES:
        seen, todo = {start}, [start]
        while todo:
            x, y = todo.pop()
            for dx, dy in DELTA.values():
                q = (x + dx, y + dy)
                if 0 <= q[0] < COLS and 0 <= q[1] < ROWS and q not in rocks and q not in seen:
                    seen.add(q)
                    todo.append(q)
        if any((col, ROWS - 1) not in seen for col in EXIT_DEPOTS):
            return False
    return True


def _next_dir(d):
    return DIRS[(DIRS.index(d) + 1) % 4]


def _default_branch(d):
    return RIGHT_OF[d]


class Switchyard(Game):
    id = "switchyard"
    solo_bots = 0
    category = "action"
    name = "Switchyard Scramble"
    icon = "🚦"
    blurb = "Build and program an automated rail yard with sorters, splitters, bridges, and signals."
    min_players = 1
    max_players = 6
    replayable = False
    settings_schema = {
        "rules": ("Rules", [("party", "Party crew"), ("classic", "Three strikes"), ("rush", "🚦 Rush hour (endless)"),
                            ("daily", "📅 Daily rush (same yard for everyone today)"),
                            ("sandbox", "🧪 Practice yard (unlimited parts, no strike-out)")], "party"),
        "pace": ("Pace", [("normal", "Normal"), ("relaxed", "🐢 Relaxed (slower beat)")], "normal"),
    }
    badges = {**Game.badges,
              "clockwork": ("🌟", "Clockwork yard", "Deliver every train of a two-entry wave"),
              "rushhero": ("🚦", "Rush hour hero", f"Reach wave {RUSH_HERO} in Rush hour"),
              "thrifty": ("🪙", "Thrifty yard", "Clear a perfect wave using at most 60% of its parts")}
    rush = False
    party = False
    sandbox = False
    daily = None
    pace = 1.0
    dry = False
    streak = 0
    best_streak = 0
    history = ()
    events = ()
    event_seq = 0
    pings = None
    test = None
    last_wave = None
    next_fall = None
    express = ()
    work = None
    work_plan = None
    frames = ()
    crash = None
    crew_stats = None
    crew_total = None
    wave_stats = None
    alerted = ()
    howto = [
        "Build an automated rail yard on the 5x5 grid before dispatching each wave. Anyone on the crew can place, rotate, or configure tiles.",
        "Use Tracks to steer trains, Sorters to filter specific shapes onto a branch, Splitters to alternate trains, Bridges to cross streams safely, and Signals to hold trains and prevent collisions.",
        "Press Dispatch Wave when ready (and toggle 2x speed if your yard is humming). You can also flip Switches or hot-patch tiles live while trains are rolling.",
        "Three waves escalate from 1 entry to 2 simultaneous entries. Party crew wins at 18/24 deliveries; Three strikes ends the match after 3 misses or crashes.",
        "🚦 Rush hour: the waves never stop. Each one is faster and busier, rocks sometimes fall, and a few spare parts arrive. Last until the third strike and beat the room's record. ⚡ Express trains count double if they arrive in time.",
        "📅 Daily rush is the same Rush hour for everyone today. 🧪 Practice yard has unlimited parts and never strikes out.",
        "🧪 Test run plays the wave on a copy of your yard before you dispatch it, and ↶ Undo steps back through build edits.",
    ]

    def check_players(self, seated):
        super().check_players(seated)
        if any(not p.human() for p in seated):
            raise GameError("Remove computer players before starting Switchyard Scramble.")

    def start(self, seated, rng):
        rules = self.s.get("rules")
        self.party = rules == "party"
        self.sandbox = rules == "sandbox"
        self.rush = rules in ("rush", "daily")
        self.daily = datetime.date.today().isoformat() if rules == "daily" else None
        if self.daily:
            rng = random.Random(f"switchyard-{self.daily}")
        self.pace = PACE.get(self.s.get("pace"), 1.0)
        self.rng = rng
        self.history = []
        self.events = []
        self.event_seq = 0
        self.pings = {}
        self.test = None
        self.last_wave = None
        self.next_fall = None
        self.alerted = set()
        self.rush_wave = None
        self.streak = self.best_streak = 0
        self.crew = {p.id for p in seated if p.human()}
        self.mirror = rng.randrange(4)
        self.wave = 0
        self.delivered = self.strikes = 0
        self.feedback = None
        self.last_edit = None
        self.won = False
        self.fast = False
        self.grid = {}
        self.next_train_id = 0
        self._apply_starter_layout()
        self.setup_wave()

    def _apply_starter_layout(self):
        """Give Wave 1 a working Circle-sorting starter line so players see flow immediately."""
        self.grid = {
            (2, 0): {"kind": "track", "dir": "S"},
            (2, 1): {"kind": "sorter", "dir": "S", "branch": "W", "shapes": [0]},
            (1, 1): {"kind": "track", "dir": "W"},
            (0, 1): {"kind": "track", "dir": "S"},
            (0, 2): {"kind": "track", "dir": "S"},
            (0, 3): {"kind": "track", "dir": "S"},
            (0, 4): {"kind": "track", "dir": "S"},
            (2, 2): {"kind": "switch", "dir": "S", "branch": "E", "state": 0},
        }

    def endless(self):
        return self.rush or self.sandbox

    def spec(self):
        return WAVES[self.wave] if self.wave < len(WAVES) else self.rush_wave

    def rockfall(self, wave):
        """A rush wave from the second on may drop a rock on the middle rows (never sealing an entry off a depot).
        Rolled one wave ahead (#1372) so the crew sees where it will land while they build."""
        rocks = list(self.rush_wave["rocks"]) if self.rush_wave else list(WAVES[-1]["rocks"])
        k = wave - len(WAVES) + 1
        if k < 2 or k % 2 or len(rocks) >= RUSH_MAX_ROCKS:
            return rocks, None
        spots = [(x, y) for x in range(COLS) for y in range(1, ROWS - 1)
                 if (x, y) not in rocks and (x, y) not in ((ex, ey + 1) for ex, ey in RUSH_ENTRIES)]
        self.rng.shuffle(spots)
        for pos in spots:
            if routes_open(rocks + [pos]):
                return rocks + [pos], pos
        return rocks, None

    def setup_wave(self):
        fell = None
        if self.wave >= len(WAVES):
            rocks, fell = self.next_fall if self.next_fall else self.rockfall(self.wave)
            self.rush_wave = rush_spec(self.wave - len(WAVES) + 1, self.rng, rocks)
            if self.sandbox:
                self.rush_wave["beat"] = max(self.rush_wave["beat"], 0.8)
        self.next_fall = None
        spec = self.spec()
        self.wave_start = self.delivered
        self.wave_misses = self.strikes
        self.stage = "build"
        self.trains = []
        self.beat = 0
        self.spawned = 0
        self.fast = False
        self.next_beat = 0.0
        self.history = []
        self.test = None
        self.wave_stats = {"holds": 0, "collision": 0, "wrong_depot": 0, "derailed": 0, "rock": 0, "stalled": 0, "lost": 0, "work": 0,
                           "express": 0, "parts": 0}
        # Remove old rocks, place new wave's rocks (refunding any player tile underneath, #1372: and saying so).
        for pos in [k for k, v in self.grid.items() if v["kind"] == "rock"]:
            del self.grid[pos]
        crushed = [pos for pos in spec["rocks"] if pos in self.grid]
        for pos in spec["rocks"]:
            self.grid[pos] = {"kind": "rock"}
        if crushed and self.wave:
            where = ", ".join(f"({x + 1},{y + 1})" for x, y in crushed)
            self.room.add_log(f"🪨 New rocks crushed {len(crushed)} tile{'s' * (len(crushed) > 1)} at {where} (parts refunded).")
        # Build rotated/mirrored spawn list for this wave.
        self.wave_spawns = [
            (b, e, target ^ self.mirror) for (b, e, target) in spec["spawns"]
        ]
        # #2194.16: from the first rush wave one train in each is an express (never the first, so there's warning)
        self.express = set()
        if self.wave >= len(WAVES) and len(self.wave_spawns) > 3:
            self.express = {self.rng.randrange(2, len(self.wave_spawns))}
        # #2194.7: from the second rush wave a work crew closes one built tile for a few beats mid-wave. The tile is
        # picked one beat ahead (so it can be shown) from a seed rolled now, so a test run meets the same crew.
        self.work = None
        self.work_plan = None
        if self.wave >= len(WAVES) + 1:
            last = self.wave_spawns[-1][0]
            self.work_plan = {"start": self.rng.randrange(2, max(3, last)), "seed": self.rng.random()}
        self.frames = []
        self.crew_stats = {}
        # #1372: what the next wave's rocks will be, so the crew can build around them now
        if self.wave + 1 < len(WAVES):
            self.next_fall = None
        elif self.endless():
            self.next_fall = self.rockfall(self.wave + 1)
        # Reset dynamic states on splitters at wave start.
        for tile in self.grid.values():
            if tile["kind"] == "splitter":
                tile["state"] = 0
        self.rockfall_at = list(fell) if fell else None
        if self.wave >= len(WAVES):
            k = self.wave - len(WAVES) + 1
            extra = f" 🪨 A rockfall blocks ({fell[0] + 1},{fell[1] + 1})!" if fell else ""
            self.room.add_log(f"🚦 Rush wave {self.wave + 1}: {len(self.wave_spawns)} trains, a beat every "
                              f"{spec['beat'] * self.pace:.2f}s, spare parts in the shed.{extra}", "big")
            if k == 1 and not self.sandbox:
                self.moment("🚦 Rush hour! The trains keep coming.", "cool", "whoosh")

    def next_rocks(self):
        """Cells that turn to rock when the next wave is set up (and aren't rock now)."""
        if self.wave + 1 < len(WAVES):
            nxt = WAVES[self.wave + 1]["rocks"]
        elif self.next_fall:
            nxt = self.next_fall[0]
        else:
            return []
        return [list(pos) for pos in nxt if (self.grid.get(tuple(pos)) or {}).get("kind") != "rock"]

    def inventory(self):
        budget = {k: SANDBOX_PARTS for k in TOOLS} if self.sandbox else dict(self.spec()["budget"])
        for tile in self.grid.values():
            kind = tile["kind"]
            if kind in budget:
                budget[kind] -= 1
        return budget

    def on_restore(self, shift):
        if getattr(self, "stage", None) == "running":
            self.next_beat += shift

    def on_leave(self, p):
        p.eliminated = True
        if self.pings:
            self.pings.pop(p.id, None)
        self.room.add_log(f"{p.name} left the yard.")
        if not any(o.id in self.crew for o in self.room.contenders()):
            self.room.finish(None, self.result_text("The crew left the yard."))

    def result_text(self, result):
        if self.sandbox:
            return f"{result} {self.delivered} delivered in practice · reached wave {self.wave + 1}"
        if self.daily:
            return f"{result} Daily rush {self.daily}: {self.delivered} delivered · reached wave {self.wave + 1}"
        if self.rush:
            return f"{result} {self.delivered} delivered · reached wave {self.wave + 1} · best streak {self.best_streak}"
        if self.party:
            return f"{result} {self.delivered}/{TOTAL} delivered · best streak {self.best_streak}"
        return f"{result} {self.delivered}/{TOTAL} delivered · {self.strikes}/3 strikes used"

    def finish(self, won):
        self.won = won
        result = "The crew wins!" if won else "The yard is shut down."
        if self.rush and not self.daily:
            best = getattr(self.room, "switch_rush_best", 0)
            if self.delivered > best:
                self.room.switch_rush_best = self.delivered
                if best:
                    self.moment(f"🏆 New yard record: {self.delivered} trains (was {best})!", "gold", "good")
            result = "🚦 Rush hour is over!"
        elif self.daily:
            result = "📅 Daily rush is over!"
        elif self.sandbox:
            result = "🧪 Practice over."
        board = [c for c in self.crew_total.values() if c["edits"] or c["flips"]]
        if len(self.crew) > 1 and board:
            # #282/#288: a party game wants a shout-out; live flips (saves under pressure) count triple
            mvp = max(board, key=lambda c: c["edits"] + 3 * c["flips"])
            self.room.add_log(f"🏅 Crew MVP: {mvp['name']} ({mvp['edits']} build edits, {mvp['flips']} live switch flips).", "big")
            result += f" MVP {mvp['name']}."
        self.room.finish(None, self.result_text(result), team_winner_ids=self.crew if won else ())

    def _check_coords(self, a):
        x, y = a.get("x"), a.get("y")
        if type(x) is not int or type(y) is not int or not (0 <= x < COLS and 0 <= y < ROWS):
            raise GameError("Choose a valid yard tile.")
        return x, y

    def _fix(self):
        """Rooms saved before these fields existed (class defaults are shared tuples/None)."""
        if not isinstance(self.history, list):
            self.history = []
        if not isinstance(self.events, list):
            self.events = []
        if self.pings is None:
            self.pings = {}
        if not isinstance(self.frames, list):
            self.frames = []
        if self.crew_stats is None:
            self.crew_stats = {}
        if self.crew_total is None:
            self.crew_total = {}
        if not isinstance(self.alerted, set):
            self.alerted = set()
        if self.wave_stats is None:
            self.wave_stats = {"holds": 0, "collision": 0, "wrong_depot": 0, "derailed": 0, "rock": 0, "stalled": 0, "lost": 0, "work": 0,
                               "express": 0, "parts": 0}

    def train_at(self, pos):
        return any((t["x"], t["y"]) == pos for t in self.trains)

    def _snapshot(self, text):
        """#1377/#2094: remember the yard before a build-phase edit so the crew can step back."""
        if self.stage != "build":
            return
        self.history.append({"grid": copy.deepcopy(self.grid), "text": text})
        del self.history[:-UNDO_DEPTH]

    def _edited(self, p, text, pos=None, flip=False):
        self.last_edit = {"name": p.name, "text": text}
        # #282/#288: who built what, for the wave recap and the crew MVP
        for book in (self.crew_stats, self.crew_total):
            mine = book.setdefault(p.id, {"name": p.name, "edits": 0, "flips": 0})
            mine["flips" if flip else "edits"] += 1
        self.test = None
        if pos is not None:
            # #1371: each teammate's last edited cell, outlined in their colour
            self.pings[p.id] = {"id": p.id, "x": pos[0], "y": pos[1], "name": p.name, "color": p.color}

    def act(self, p, a):
        if p.spectator or p.eliminated or p.id not in self.crew:
            raise GameError("Only the crew can operate the yard.")
        if a.get("gameNo") != self.room.game_no:
            self.room.no_bump = True
            return
        self._fix()

        kind_act = a.get("type")
        if self.stage == "running":
            self.frame(time.time())
            if self.room.phase != "playing":
                return

        if kind_act == "dispatch":
            if self.stage != "build":
                self.room.no_bump = True
                return
            self.stage = "running"
            self.beat = 0
            self.spawned = 0
            self.history = []
            self.test = None
            self.crash = None
            self.wave_stats["parts"] = sum(1 for t in self.grid.values() if t["kind"] != "rock")
            self.next_beat = time.time()
            self.step(self.next_beat)
            self.next_beat = time.time() + self.beat_length()
            self.last_edit = {"name": p.name, "text": "dispatched the wave"}
            return

        if kind_act == "set_speed":
            fast = bool(a.get("fast"))
            if self.fast == fast:
                self.room.no_bump = True
                return
            now = time.time()
            if self.stage == "running":
                # Scale remaining time to next beat smoothly.
                remaining = max(0.0, self.next_beat - now)
                old_len = self.beat_length()
                self.fast = fast
                new_len = self.beat_length()
                self.next_beat = now + remaining * (new_len / old_len)
            else:
                self.fast = fast
            return

        if kind_act == "test_run":
            # #1377: play the wave on a copy of the yard; nothing counts
            if self.stage != "build":
                raise GameError("Test runs happen between waves.")
            self.test = {**self.dry_run(), "by": p.name}
            self.last_edit = {"name": p.name, "text": "ran a test"}
            return

        if kind_act == "undo":
            if self.stage != "build":
                raise GameError("Undo works between waves.")
            if not self.history:
                self.room.no_bump = True
                return
            last = self.history.pop()
            self.grid = last["grid"]
            self._edited(p, f"undid “{last['text']}”")
            return

        if kind_act == "reset_yard":
            if self.stage != "build":
                raise GameError("Can only clear the yard between waves.")
            self._snapshot("reset the yard")
            self.grid = {tuple(pos): {"kind": "rock"} for pos in self.spec()["rocks"]}
            if self.wave == 0 and a.get("starter"):
                self._apply_starter_layout()
                for pos in WAVES[0]["rocks"]:
                    self.grid[pos] = {"kind": "rock"}
            self._edited(p, "loaded the starter line" if self.wave == 0 and a.get("starter") else "cleared the yard")
            return

        if kind_act == "toggle_switch":
            pos = self._check_coords(a)
            tile = self.grid.get(pos)
            if not tile or tile["kind"] != "switch":
                raise GameError("No manual switch at that tile.")
            self._snapshot("flipped a switch")
            tile["state"] = 1 - tile["state"]
            self._edited(p, f"flipped switch ({pos[0]+1},{pos[1]+1})", pos, flip=self.stage == "running")
            return

        if kind_act == "remove_tile":
            pos = self._check_coords(a)
            tile = self.grid.get(pos)
            if not tile or tile["kind"] == "rock":
                self.room.no_bump = True
                return
            if self.stage == "running" and self.train_at(pos):
                # #1369: pulling the rail out from under a train was an instant derailment
                raise GameError("A train is on that tile: wait for it to pass.")
            self._snapshot(f"removed a {tile['kind']}")
            del self.grid[pos]
            self._edited(p, f"cleared ({pos[0]+1},{pos[1]+1})", pos)
            return

        if kind_act == "place_tile":
            pos = self._check_coords(a)
            existing = self.grid.get(pos)
            if existing and existing["kind"] == "rock":
                raise GameError("Cannot build on a rock obstacle.")
            tool = a.get("kind")
            if tool not in TOOLS:
                raise GameError("Choose a valid yard component.")
            inv = self.inventory()
            same_kind = existing and existing["kind"] == tool
            if not same_kind and inv.get(tool, 0) <= 0:
                raise GameError(f"No {tool}s left in this wave's budget.")
            if existing and not same_kind and self.stage == "running" and self.train_at(pos):
                raise GameError("A train is on that tile: wait for it to pass.")   # #2081

            if same_kind and "dir" not in a:
                # Tapping an existing tile of the same kind rotates it: the whole tile, so a sorter's or switch's
                # custom branch keeps its place relative to the main line (#2082)
                if tool == "bridge":
                    self.room.no_bump = True
                    return
                self._snapshot(f"rotated a {tool}")
                existing["dir"] = _next_dir(existing["dir"])
                if "branch" in existing:
                    existing["branch"] = _next_dir(existing["branch"])
                self._edited(p, f"rotated {tool} ({pos[0]+1},{pos[1]+1})", pos)
                return

            d = a.get("dir", "S")
            if d not in DIRS:
                raise GameError("Invalid direction.")
            tile = {"kind": tool}
            if tool != "bridge":
                tile["dir"] = d
            if tool in ("sorter", "splitter", "switch"):
                branch = a.get("branch", _default_branch(d))
                if branch not in DIRS or branch == d:
                    branch = _default_branch(d)
                tile["branch"] = branch
            if tool == "sorter":
                shapes = a.get("shapes", [0])
                if not isinstance(shapes, list):
                    raise GameError("Invalid sorter shapes.")
                clean = sorted({s for s in shapes if type(s) is int and 0 <= s < 4})
                tile["shapes"] = clean
            if tool in ("splitter", "switch"):
                tile["state"] = 0
            self._snapshot(f"placed a {tool}")
            self.grid[pos] = tile
            self._edited(p, f"placed {tool} at ({pos[0]+1},{pos[1]+1})", pos)
            return

        if kind_act == "configure_tile":
            pos = self._check_coords(a)
            tile = self.grid.get(pos)
            if not tile or tile["kind"] in ("rock", "bridge"):
                raise GameError("Nothing configurable at that tile.")
            if "branch" in a and tile["kind"] in ("sorter", "splitter", "switch"):
                b = a["branch"]
                if b not in DIRS or b == a.get("dir", tile["dir"]):
                    raise GameError("Branch direction must differ from main direction.")
            if "dir" in a and a["dir"] not in DIRS:
                raise GameError("Invalid direction.")
            if "shapes" in a and tile["kind"] == "sorter" and not isinstance(a["shapes"], list):
                raise GameError("Invalid sorter shapes.")
            self._snapshot(f"changed a {tile['kind']}")
            if "dir" in a:
                old, d = tile["dir"], a["dir"]
                tile["dir"] = d
                if "branch" in tile and tile["branch"] == d:
                    tile["branch"] = old   # #2082: the two lines swap rather than the branch jumping to a default
            if "branch" in a and tile["kind"] in ("sorter", "splitter", "switch"):
                tile["branch"] = a["branch"]
            if "shapes" in a and tile["kind"] == "sorter":
                tile["shapes"] = sorted({s for s in a["shapes"] if type(s) is int and 0 <= s < 4})
            self._edited(p, f"updated {tile['kind']} ({pos[0]+1},{pos[1]+1})", pos)
            return

        raise GameError("Unknown Switchyard action.")

    def beat_length(self):
        base = self.spec()["beat"] * self.pace
        return base / 2.0 if self.fast else base

    def frame(self, now):
        if self.room.paused or self.stage != "running" or now < self.next_beat:
            return False
        self._fix()
        while self.room.phase == "playing" and self.stage == "running" and now >= self.next_beat:
            at = self.next_beat
            self.next_beat += self.beat_length()
            self.step(at)
        return True

    def _exit_dir(self, tile, train):
        kind = tile["kind"]
        if kind in ("track", "signal"):
            return tile["dir"]
        if kind == "bridge":
            return OPPOSITE[train["from"]]
        if kind == "sorter":
            return tile["branch"] if train["target"] in tile["shapes"] else tile["dir"]
        if kind in ("splitter", "switch"):
            return tile["branch"] if tile["state"] == 1 else tile["dir"]
        return "S"

    def _event(self, ev):
        """#2080: every arrival and strike of a beat is kept (a short ring), not just the last one."""
        self.event_seq += 1
        ev["seq"] = self.event_seq
        ev["beat"] = self.beat
        self.events.append(ev)
        del self.events[:-12]
        self.feedback = ev

    def _record_miss(self, train_id, target, reason, depot=None, x=None, y=None):
        if reason in ("collision", "derailed", "rock", "work", "wrong_depot") and x is not None:
            self._crashed.append([train_id, target, x, min(y, ROWS - 1) if y is not None else 0, 0])
        self.strikes += 1
        self.streak = 0
        if reason in self.wave_stats:
            self.wave_stats[reason] += 1
        self._event({"id": train_id, "target": target, "correct": False, "reason": reason,
                     "depot": depot, "x": x, "y": y})

    @staticmethod
    def _axis(d):
        return "NS" if d in ("N", "S") else "EW"

    def _blocked(self, t, dest, out, movers, staying):
        """Would a signal train moving `out` into `dest` meet another train there? A bridge takes one train on each
        axis (#2079), so only a train on the same axis blocks it."""
        if self.work_at() == dest:
            return True     # a signal waits for the work crew too
        dtile = self.grid.get(dest)
        bridge = bool(dtile) and dtile["kind"] == "bridge"
        ax = self._axis(out)
        other = staying.get(dest)
        if other and (not bridge or self._axis(other["from"]) == ax):
            return True
        return any(o is not t and odest == dest and (not bridge or self._axis(oout) == ax)
                   for o, odest, oout in movers)

    def work_at(self):
        """The tile a work crew has closed this beat, if any."""
        w = self.work
        return (w["x"], w["y"]) if w and w["from"] <= self.beat < w["until"] else None

    def _plan_work(self):
        plan = self.work_plan
        if plan and self.beat == plan["start"] - 1 and not self.work:
            busy = {(t["x"], t["y"]) for t in self.trains}
            entries = {tuple(e) for e in self.spec()["entries"]}
            spots = sorted(pos for pos, tile in self.grid.items()
                           if tile["kind"] != "rock" and pos not in entries and pos not in busy)
            if spots:
                x, y = spots[int(plan["seed"] * len(spots))]
                self.work = {"x": x, "y": y, "from": plan["start"], "until": plan["start"] + WORK_BEATS}
                if not self.dry:
                    self.room.add_log(f"🚧 A work crew is coming to ({x + 1},{y + 1}): it closes that tile for {WORK_BEATS} beats!")

    def step(self, at):
        self._crashed = []
        self._plan_work()
        # 1. Plan movement for each train on the grid.
        plans = []
        for t in self.trains:
            pos = (t["x"], t["y"])
            tile = self.grid.get(pos)
            if not tile or tile["kind"] == "rock":
                plans.append((t, "derail", pos, None))
                continue
            out_dir = self._exit_dir(tile, t)
            dx, dy = DELTA[out_dir]
            plans.append((t, "move", (t["x"] + dx, t["y"] + dy), out_dir))

        # 2. Signal holds, settled until nothing changes (#2078): holding one train can block the signal behind it,
        #    whatever order the trains are listed in. Two signals feeding one cell: the first waits, the other goes.
        held_ids = set()
        while True:
            movers = [(t, dest, out) for t, kind, dest, out in plans if kind == "move" and t["id"] not in held_ids]
            staying = {(t["x"], t["y"]): t for t, kind, _, _ in plans if kind == "move" and t["id"] in held_ids}
            blocked = [t for t, dest, out in movers
                       if self.grid[(t["x"], t["y"])]["kind"] == "signal" and self._blocked(t, dest, out, movers, staying)]
            if not blocked:
                break
            # hold first a train nobody is waiting to move into (holding it doesn't back anything up), then the one
            # that has waited least, so a busy loop doesn't gridlock and a long wait gets its turn
            wanted = {dest for _, dest, _ in movers}
            hold = min(blocked, key=lambda t: ((t["x"], t["y"]) in wanted, t.get("wait", 0)))
            held_ids.add(hold["id"])

        # #1367: two trains swapping cells head-on used to pass through each other
        routes = {((t["x"], t["y"]), dest): t["id"] for t, kind, dest, _ in plans if kind == "move" and t["id"] not in held_ids}
        swapped = {tid for (src, dest), tid in routes.items() if (dest, src) in routes}

        # 3. Apply moves & arrivals.
        next_trains = []
        for t, kind, dest, out_dir in plans:
            t["age"] = t.get("age", 0) + 1
            if t["age"] >= LOST_BEATS and kind == "move":
                self._record_miss(t["id"], t["target"], "lost", x=t["x"], y=t["y"])
                continue
            if t["id"] in held_ids:
                t["held"] = True
                t["wait"] = t.get("wait", 0) + 1
                self.wave_stats["holds"] += 1
                if t["wait"] >= STALL_BEATS:
                    # a deadlock (signals waiting on each other) would never end the wave
                    self._record_miss(t["id"], t["target"], "stalled", x=t["x"], y=t["y"])
                    continue
                if t["wait"] == STALL_WARN and not self.dry and t["id"] not in self.alerted:
                    self.alerted.add(t["id"])
                    self.room.add_log(f"⚠️ A train has waited {STALL_WARN} beats at the signal ({t['x'] + 1},{t['y'] + 1}): "
                                      f"clear the line ahead or it is pulled off after {STALL_BEATS}.")
                next_trains.append(t)
                continue
            t["held"] = False
            if kind == "derail":
                self._record_miss(t["id"], t["target"], "derailed", x=t["x"], y=t["y"])
                continue
            if t["id"] in swapped:
                self._record_miss(t["id"], t["target"], "collision", x=dest[0], y=dest[1])
                continue
            # Flip splitter only when a train actually leaves it.
            cur_tile = self.grid.get((t["x"], t["y"]))
            if cur_tile and cur_tile["kind"] == "splitter":
                cur_tile["state"] = 1 - cur_tile["state"]

            nx, ny = dest
            if ny == ROWS and out_dir == "S" and nx in EXIT_DEPOTS:
                depot = EXIT_DEPOTS[nx]
                if depot == t["target"]:
                    self._deliver(t, depot, nx, ny)
                else:
                    self._record_miss(t["id"], t["target"], "wrong_depot", depot=depot, x=nx, y=ny)
                continue

            if not (0 <= nx < COLS and 0 <= ny < ROWS):
                self._record_miss(t["id"], t["target"], "derailed", x=t["x"], y=t["y"])
                continue

            if (nx, ny) == self.work_at():
                self._record_miss(t["id"], t["target"], "work", x=nx, y=ny)
                continue
            dest_tile = self.grid.get((nx, ny))
            if not dest_tile or dest_tile["kind"] == "rock":
                reason = "rock" if dest_tile and dest_tile["kind"] == "rock" else "derailed"
                self._record_miss(t["id"], t["target"], reason, x=nx, y=ny)
                continue

            moved = {k: v for k, v in t.items() if k in ("id", "target", "express", "due", "age")}
            next_trains.append({**moved, "x": nx, "y": ny, "from": OPPOSITE[out_dir], "held": False, "wait": 0})

        # 4. Resolve collisions on the grid (bridges allow 1 N/S + 1 E/W train).
        by_cell = {}
        for t in next_trains:
            by_cell.setdefault((t["x"], t["y"]), []).append(t)

        surviving = []
        for pos, group in by_cell.items():
            if len(group) == 1:
                surviving.append(group[0])
                continue
            tile = self.grid.get(pos)
            if tile and tile["kind"] == "bridge":
                ns = [t for t in group if t["from"] in ("N", "S")]
                ew = [t for t in group if t["from"] in ("E", "W")]
                for axis_group in (ns, ew):
                    if len(axis_group) == 1:
                        surviving.append(axis_group[0])
                    else:
                        for t in axis_group:
                            self._record_miss(t["id"], t["target"], "collision", x=pos[0], y=pos[1])
            else:
                for t in group:
                    self._record_miss(t["id"], t["target"], "collision", x=pos[0], y=pos[1])

        self.trains = surviving

        # 5. Spawn scheduled trains for this beat.
        entries = self.spec()["entries"]
        while self.spawned < len(self.wave_spawns) and self.wave_spawns[self.spawned][0] == self.beat:
            _, entry_idx, target = self.wave_spawns[self.spawned]
            express = self.spawned in self.express
            self.spawned += 1
            ex, ey = entries[entry_idx]
            tid = self.next_train_id
            self.next_train_id += 1
            entry_tile = self.grid.get((ex, ey))
            if not entry_tile or entry_tile["kind"] == "rock":
                self._record_miss(tid, target, "derailed", x=ex, y=ey)
            elif any(t["x"] == ex and t["y"] == ey for t in self.trains):
                self._record_miss(tid, target, "collision", x=ex, y=ey)
            else:
                train = {"id": tid, "target": target, "x": ex, "y": ey, "from": "N", "held": False, "wait": 0}
                if express:
                    train.update(express=True, due=self.beat + EXPRESS_DUE)
                self.trains.append(train)

        # #2194.9: keep the last few beats; a crash gets a slow-motion replay of its run-up
        frame = [[t["id"], t["target"], t["x"], t["y"], 1 if t.get("held") else 0] for t in self.trains]
        if self._crashed and not self.dry:
            self.crash = {"seq": self.event_seq, "frames": self.frames[-CRASH_FRAMES:] + [frame + self._crashed],
                          "at": self._crashed[0][2:4]}
        self.frames.append(frame)
        del self.frames[:-CRASH_FRAMES]
        self.beat += 1
        if self.dry:
            return

        # 6. Check failure or wave completion.
        if self.party and self.stage == "running":
            # #1370: stop when the crew can no longer reach the goal, instead of waiting out every train
            left = len(self.trains) + len(self.wave_spawns) - self.spawned + sum(len(w["spawns"]) for w in WAVES[self.wave + 1:])
            if self.delivered + left < PARTY_GOAL:
                self.room.add_log(f"🚧 {PARTY_GOAL} deliveries are out of reach now ({self.delivered} in, {left} trains left).")
                self.finish(False)
                return

        if not self.party and not self.sandbox and self.strikes >= 3:
            self.finish(self.rush and self.wave >= len(WAVES))
            return

        if self.spawned == len(self.wave_spawns) and not self.trains:
            self.wave_clear()
            if self.wave == len(WAVES) - 1 and not self.endless():
                self.finish(not self.party or self.delivered >= PARTY_GOAL)
            else:
                self.wave += 1
                if self.rush and self.wave + 1 == RUSH_HERO:
                    for pid in self.crew:
                        self.award(pid, "rushhero")
                self.setup_wave()

    def _deliver(self, t, depot, x, y):
        self.delivered += 1
        self.streak += 1
        self.best_streak = max(self.best_streak, self.streak)
        bonus = bool(t.get("express")) and self.beat <= t.get("due", -1)
        if bonus:
            self.delivered += 1   # an express on time counts double
            self.wave_stats["express"] += 1
        self._event({"id": t["id"], "target": t["target"], "correct": True, "reason": "delivered",
                     "depot": depot, "x": x, "y": y, "bonus": bonus})
        if self.dry:
            return
        if bonus:
            self.moment("⚡ Express on time: counts double!", "gold", "pickup")
        elif self.streak and self.streak % 5 == 0:
            self.moment(f"🔥 {self.streak} trains in a row!", "good")

    def dry_run(self):
        """Run this wave on a copy of the yard (#1377). Returns per-beat train positions and arrivals for the ghost
        replay, and a summary."""
        sim = copy.copy(self)
        sim.dry = True
        sim.grid = copy.deepcopy(self.grid)
        for tile in sim.grid.values():
            if tile["kind"] == "splitter":
                tile["state"] = 0
        sim.trains, sim.events, sim.alerted, sim.frames, sim.work = [], [], set(), [], None
        sim.beat = sim.spawned = sim.delivered = sim.strikes = sim.streak = sim.best_streak = 0
        sim.event_seq = sim.next_train_id = 0
        sim.wave_stats = {k: 0 for k in self.wave_stats}
        frames, misses, got, seen = [], [], 0, 0
        for _ in range(TEST_BEATS):
            sim.step(0)
            new = [e for e in sim.events if e["seq"] > seen]
            seen = sim.event_seq
            for e in new:
                if e["correct"]:
                    got += 1
                else:
                    misses.append({k: e[k] for k in ("reason", "x", "y", "depot", "target", "beat")})
            frames.append({"t": [[t["id"], t["target"], t["x"], t["y"], 1 if t.get("held") else 0] for t in sim.trains],
                           "e": [[e["x"], e["y"], 1 if e["correct"] else 0] for e in new]})
            if sim.spawned == len(sim.wave_spawns) and not sim.trains:
                break
        done = sim.spawned == len(sim.wave_spawns) and not sim.trains
        self.event_seq += 1
        return {"seq": self.event_seq, "frames": frames, "delivered": got, "sent": len(self.wave_spawns),
                "misses": misses[:8], "missCount": len(misses), "holds": sim.wave_stats["holds"], "done": done}

    def wave_clear(self):
        """A wave's last train is in: say how it went, and cheer a perfect one."""
        got, sent = self.delivered - self.wave_start, len(self.wave_spawns)
        perfect = self.strikes == self.wave_misses
        st = self.wave_stats
        budget = sum(self.spec()["budget"].values())
        self.last_wave = {"wave": self.wave + 1, "got": got, "sent": sent, "perfect": perfect, "holds": st["holds"],
                          "collision": st["collision"], "wrong": st["wrong_depot"], "derailed": st["derailed"] + st["rock"],
                          "stalled": st["stalled"] + st["lost"], "express": st["express"], "parts": st["parts"],
                          "budget": None if self.sandbox else budget, "work": st["work"],
                          "crew": sorted(self.crew_stats.values(), key=lambda c: -(c["edits"] + 3 * c["flips"]))[:6]}
        parts = "" if self.sandbox else f" · {st['parts']}/{budget} parts"
        self.room.add_log(f"{'🌟' if perfect else '✅'} Wave {self.wave + 1} clear: {got}/{sent} delivered{parts}.", "info")
        if perfect and len(self.spec()["entries"]) > 1:
            for pid in self.crew:
                self.award(pid, "clockwork")
        if perfect and not self.sandbox and st["parts"] <= 0.6 * budget:
            # #2194.20: a perfect wave on a lean yard
            for pid in self.crew:
                self.award(pid, "thrifty")
            self.moment(f"🪙 Thrifty yard: perfect with {st['parts']} of {budget} parts!", "gold", "chip")
        elif perfect and (self.wave >= 2 or self.rush):
            self.moment(f"🌟 Perfect wave {self.wave + 1}: {got}/{sent}!", "good", "good")

    def final_scores(self):
        return {pid: self.delivered for pid in getattr(self, "crew", ())}

    def view(self, p):
        self._fix()
        now = self.room.paused or time.time()
        playing = self.room.phase == "playing"
        can_edit = playing and not (self.room.paused or p.spectator or p.eliminated) and p.id in self.crew
        spec = self.spec()
        build = self.stage == "build"
        upcoming = [
            {"entry": e, "target": target, "beat": b, **({"express": True} if i in self.express else {})}
            for i, (b, e, target) in enumerate(self.wave_spawns) if i >= self.spawned
        ]
        cells = [
            {"x": x, "y": y, **tile}
            for (x, y), tile in sorted(self.grid.items())
        ]
        return {"switchyard": {
            "cols": COLS,
            "rows": ROWS,
            "wave": self.wave + 1,
            "waves": None if self.endless() else len(WAVES),
            "rush": self.rush,
            "sandbox": self.sandbox,
            "daily": self.daily,
            "relaxed": self.pace > 1,
            "rushWave": self.wave - len(WAVES) + 1 if self.wave >= len(WAVES) else 0,
            "record": getattr(self.room, "switch_rush_best", 0) if self.rush and not self.daily else None,
            "rockfall": getattr(self, "rockfall_at", None) if build else None,
            "nextRocks": self.next_rocks() if build else [],
            "stage": self.stage,
            "fast": self.fast,
            "beat": self.beat,
            "beatLength": self.beat_length(),
            "timeLeft": max(0.0, self.next_beat - now) if playing and self.stage == "running" else 0.0,
            "entries": [list(e) for e in spec["entries"]],
            "depots": [{"col": col, "depot": d} for col, d in EXIT_DEPOTS.items()],
            "cells": cells,
            "inventory": self.inventory(),
            "trains": [dict(t) for t in self.trains],
            "upcoming": upcoming[:8],
            "upcomingCount": len(upcoming),
            "delivered": self.delivered,
            "total": None if self.endless() else TOTAL,
            "strikes": self.strikes,
            "goal": PARTY_GOAL if self.party else None,
            "streak": self.streak,
            "bestStreak": self.best_streak,
            "feedback": self.feedback,
            "events": list(self.events),
            "lastEdit": self.last_edit,
            "pings": list(self.pings.values()),
            "undo": self.history[-1]["text"] if build and self.history else None,
            "test": self.test if build else None,
            "lastWave": self.last_wave if build else None,
            "stall": [STALL_WARN, STALL_BEATS],
            "work": dict(self.work, active=self.work_at() is not None) if self.work and self.beat < self.work["until"] else None,
            "crash": self.crash if self.stage == "running" or build else None,
            "won": self.won,
            "canEdit": can_edit,
        }}
