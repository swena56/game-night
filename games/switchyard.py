"""An automated rail yard puzzle-action game, advanced by the room's real-time frame ticker."""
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
        "rules": ("Rules", [("party", "Party crew"), ("classic", "Three strikes"), ("rush", "🚦 Rush hour (endless)")], "party"),
    }
    badges = {**Game.badges,
              "clockwork": ("🌟", "Clockwork yard", "Deliver every train of a two-entry wave"),
              "rushhero": ("🚦", "Rush hour hero", f"Reach wave {RUSH_HERO} in Rush hour")}
    rush = False
    party = False
    streak = 0
    best_streak = 0
    howto = [
        "Build an automated rail yard on the 5x5 grid before dispatching each wave. Anyone on the crew can place, rotate, or configure tiles.",
        "Use Tracks to steer trains, Sorters to filter specific shapes onto a branch, Splitters to alternate trains, Bridges to cross streams safely, and Signals to hold trains and prevent collisions.",
        "Press Dispatch Wave when ready (and toggle 2x speed if your yard is humming). You can also flip Switches or hot-patch tiles live while trains are rolling.",
        "Three waves escalate from 1 entry to 2 simultaneous entries. Party crew wins at 18/24 deliveries; Three strikes ends the match after 3 misses or crashes.",
        "🚦 Rush hour: the waves never stop. Each one is faster and busier, rocks sometimes fall, and a few spare parts arrive. Last until the third strike and beat the room's record.",
    ]

    def check_players(self, seated):
        super().check_players(seated)
        if any(not p.human() for p in seated):
            raise GameError("Remove computer players before starting Switchyard Scramble.")

    def start(self, seated, rng):
        self.party = self.s.get("rules") == "party"
        self.rush = self.s.get("rules") == "rush"
        self.rng = rng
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

    def spec(self):
        return WAVES[self.wave] if self.wave < len(WAVES) else self.rush_wave

    def rockfall(self):
        """A rush wave from the second on may drop a rock on the middle rows (never sealing an entry off a depot)."""
        rocks = list(self.rush_wave["rocks"]) if self.rush_wave else list(WAVES[-1]["rocks"])
        k = self.wave - len(WAVES) + 1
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
            rocks, fell = self.rockfall()
            self.rush_wave = rush_spec(self.wave - len(WAVES) + 1, self.rng, rocks)
        spec = self.spec()
        self.wave_start = self.delivered
        self.wave_misses = self.strikes
        self.stage = "build"
        self.trains = []
        self.beat = 0
        self.spawned = 0
        self.fast = False
        self.next_beat = 0.0
        # Remove old rocks, place new wave's rocks (refunding any player tile underneath).
        for pos in [k for k, v in self.grid.items() if v["kind"] == "rock"]:
            del self.grid[pos]
        for pos in spec["rocks"]:
            self.grid[pos] = {"kind": "rock"}
        # Build rotated/mirrored spawn list for this wave.
        self.wave_spawns = [
            (b, e, target ^ self.mirror) for (b, e, target) in spec["spawns"]
        ]
        # Reset dynamic states on splitters at wave start.
        for tile in self.grid.values():
            if tile["kind"] == "splitter":
                tile["state"] = 0
        self.rockfall_at = list(fell) if fell else None
        if self.wave >= len(WAVES):
            k = self.wave - len(WAVES) + 1
            extra = f" 🪨 A rockfall blocks ({fell[0] + 1},{fell[1] + 1})!" if fell else ""
            self.room.add_log(f"🚦 Rush wave {self.wave + 1}: {len(self.wave_spawns)} trains, a beat every "
                              f"{spec['beat']:.2f}s, spare parts in the shed.{extra}", "big")
            if k == 1:
                self.moment("🚦 Rush hour! The trains keep coming.", "cool", "whoosh")

    def inventory(self):
        budget = dict(self.spec()["budget"])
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
        self.room.add_log(f"{p.name} left the yard.")
        if not any(o.id in self.crew for o in self.room.contenders()):
            self.room.finish(None, self.result_text("The crew left the yard."))

    def result_text(self, result):
        if self.rush:
            return f"{result} {self.delivered} delivered · reached wave {self.wave + 1} · best streak {self.best_streak}"
        if self.party:
            return f"{result} {self.delivered}/{TOTAL} delivered · best streak {self.best_streak}"
        return f"{result} {self.delivered}/{TOTAL} delivered · {self.strikes}/3 strikes used"

    def finish(self, won):
        self.won = won
        result = "The crew wins!" if won else "The yard is shut down."
        if self.rush:
            best = getattr(self.room, "switch_rush_best", 0)
            if self.delivered > best:
                self.room.switch_rush_best = self.delivered
                if best:
                    self.moment(f"🏆 New yard record: {self.delivered} trains (was {best})!", "gold", "good")
            result = "🚦 Rush hour is over!"
        self.room.finish(None, self.result_text(result), team_winner_ids=self.crew if won else ())

    def _check_coords(self, a):
        x, y = a.get("x"), a.get("y")
        if type(x) is not int or type(y) is not int or not (0 <= x < COLS and 0 <= y < ROWS):
            raise GameError("Choose a valid yard tile.")
        return x, y

    def act(self, p, a):
        if p.spectator or p.eliminated or p.id not in self.crew:
            raise GameError("Only the crew can operate the yard.")
        if a.get("gameNo") != self.room.game_no:
            self.room.no_bump = True
            return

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

        if kind_act == "reset_yard":
            if self.stage != "build":
                raise GameError("Can only clear the yard between waves.")
            self.grid = {tuple(pos): {"kind": "rock"} for pos in self.spec()["rocks"]}
            if self.wave == 0 and a.get("starter"):
                self._apply_starter_layout()
                for pos in WAVES[0]["rocks"]:
                    self.grid[pos] = {"kind": "rock"}
            self.last_edit = {"name": p.name, "text": "reset the yard"}
            return

        if kind_act == "toggle_switch":
            pos = self._check_coords(a)
            tile = self.grid.get(pos)
            if not tile or tile["kind"] != "switch":
                raise GameError("No manual switch at that tile.")
            tile["state"] = 1 - tile["state"]
            self.last_edit = {"name": p.name, "text": f"flipped switch ({pos[0]+1},{pos[1]+1})"}
            return

        if kind_act == "remove_tile":
            pos = self._check_coords(a)
            tile = self.grid.get(pos)
            if not tile or tile["kind"] == "rock":
                self.room.no_bump = True
                return
            del self.grid[pos]
            self.last_edit = {"name": p.name, "text": f"cleared ({pos[0]+1},{pos[1]+1})"}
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

            if same_kind and "dir" not in a:
                # Tapping an existing tile of the same kind rotates it.
                if tool == "bridge":
                    self.room.no_bump = True
                    return
                new_dir = _next_dir(existing["dir"])
                existing["dir"] = new_dir
                if "branch" in existing and existing["branch"] == new_dir:
                    existing["branch"] = _default_branch(new_dir)
                self.last_edit = {"name": p.name, "text": f"rotated {tool} ({pos[0]+1},{pos[1]+1})"}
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
            self.grid[pos] = tile
            self.last_edit = {"name": p.name, "text": f"placed {tool} at ({pos[0]+1},{pos[1]+1})"}
            return

        if kind_act == "configure_tile":
            pos = self._check_coords(a)
            tile = self.grid.get(pos)
            if not tile or tile["kind"] in ("rock", "bridge"):
                raise GameError("Nothing configurable at that tile.")
            if "dir" in a:
                d = a["dir"]
                if d not in DIRS:
                    raise GameError("Invalid direction.")
                tile["dir"] = d
                if "branch" in tile and tile["branch"] == d:
                    tile["branch"] = _default_branch(d)
            if "branch" in a and tile["kind"] in ("sorter", "splitter", "switch"):
                b = a["branch"]
                if b not in DIRS or b == tile["dir"]:
                    raise GameError("Branch direction must differ from main direction.")
                tile["branch"] = b
            if "shapes" in a and tile["kind"] == "sorter":
                shapes = a["shapes"]
                if not isinstance(shapes, list):
                    raise GameError("Invalid sorter shapes.")
                tile["shapes"] = sorted({s for s in shapes if type(s) is int and 0 <= s < 4})
            self.last_edit = {"name": p.name, "text": f"updated {tile['kind']} ({pos[0]+1},{pos[1]+1})"}
            return

        raise GameError("Unknown Switchyard action.")

    def beat_length(self):
        base = self.spec()["beat"]
        return base / 2.0 if self.fast else base

    def frame(self, now):
        if self.room.paused or self.stage != "running" or now < self.next_beat:
            return False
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

    def _record_miss(self, train_id, target, reason, depot=None, x=None, y=None):
        self.strikes += 1
        self.streak = 0
        self.feedback = {
            "id": train_id,
            "target": target,
            "correct": False,
            "reason": reason,
            "depot": depot,
            "x": x,
            "y": y,
        }

    def step(self, at):
        # 1. Plan movement for each train on the grid.
        plans = []
        occupied = {(t["x"], t["y"]) for t in self.trains}
        for t in self.trains:
            pos = (t["x"], t["y"])
            tile = self.grid.get(pos)
            if not tile or tile["kind"] == "rock":
                plans.append((t, "derail", pos, None))
                continue
            out_dir = self._exit_dir(tile, t)
            dx, dy = DELTA[out_dir]
            nx, ny = t["x"] + dx, t["y"] + dy
            plans.append((t, "move", (nx, ny), out_dir))

        # 2. Resolve signal holds: if a signal's destination is occupied by a train staying put
        #    or targeted by another moving train, hold the signal train for 1 beat.
        dest_counts = {}
        staying = set()
        for t, kind, dest, _ in plans:
            if kind == "move":
                dest_counts[dest] = dest_counts.get(dest, 0) + 1
        held_ids = set()
        for t, kind, dest, _ in plans:
            if kind == "move":
                tile = self.grid.get((t["x"], t["y"]))
                if tile and tile["kind"] == "signal":
                    if dest in occupied and (dest_counts.get(dest, 0) > 1 or dest in staying):
                        held_ids.add(t["id"])
                        staying.add((t["x"], t["y"]))
                    elif dest_counts.get(dest, 0) > 1:
                        held_ids.add(t["id"])
                        staying.add((t["x"], t["y"]))

        # 3. Apply moves & arrivals.
        next_trains = []
        for t, kind, dest, out_dir in plans:
            if t["id"] in held_ids:
                t["held"] = True
                next_trains.append(t)
                continue
            t["held"] = False
            if kind == "derail":
                self._record_miss(t["id"], t["target"], "derailed", x=t["x"], y=t["y"])
                continue
            # Flip splitter only when a train actually leaves it.
            cur_tile = self.grid.get((t["x"], t["y"]))
            if cur_tile and cur_tile["kind"] == "splitter":
                cur_tile["state"] = 1 - cur_tile["state"]

            nx, ny = dest
            if ny == ROWS and out_dir == "S" and nx in EXIT_DEPOTS:
                depot = EXIT_DEPOTS[nx]
                correct = depot == t["target"]
                if correct:
                    self.delivered += 1
                    self.streak += 1
                    self.best_streak = max(self.best_streak, self.streak)
                    self.feedback = {
                        "id": t["id"], "target": t["target"], "correct": True,
                        "reason": "delivered", "depot": depot, "x": nx, "y": ny,
                    }
                else:
                    self._record_miss(t["id"], t["target"], "wrong_depot", depot=depot, x=nx, y=ny)
                continue

            if not (0 <= nx < COLS and 0 <= ny < ROWS):
                self._record_miss(t["id"], t["target"], "derailed", x=t["x"], y=t["y"])
                continue

            dest_tile = self.grid.get((nx, ny))
            if not dest_tile or dest_tile["kind"] == "rock":
                reason = "rock" if dest_tile and dest_tile["kind"] == "rock" else "derailed"
                self._record_miss(t["id"], t["target"], reason, x=nx, y=ny)
                continue

            next_trains.append({
                "id": t["id"],
                "target": t["target"],
                "x": nx,
                "y": ny,
                "from": OPPOSITE[out_dir],
                "held": False,
            })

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
                self.trains.append({"id": tid, "target": target, "x": ex, "y": ey, "from": "N", "held": False})

        self.beat += 1

        # 6. Check failure or wave completion.
        if not self.party and self.strikes >= 3:
            self.finish(self.rush and self.wave >= len(WAVES))
            return

        if self.spawned == len(self.wave_spawns) and not self.trains:
            self.wave_clear()
            if self.wave == len(WAVES) - 1 and not self.rush:
                self.finish(not self.party or self.delivered >= PARTY_GOAL)
            else:
                self.wave += 1
                if self.rush and self.wave + 1 == RUSH_HERO:
                    for pid in self.crew:
                        self.award(pid, "rushhero")
                self.setup_wave()

    def wave_clear(self):
        """A wave's last train is in: say how it went, and cheer a perfect one."""
        got, sent = self.delivered - self.wave_start, len(self.wave_spawns)
        perfect = self.strikes == self.wave_misses
        self.room.add_log(f"{'🌟' if perfect else '✅'} Wave {self.wave + 1} clear: {got}/{sent} delivered.", "info")
        if perfect and len(self.spec()["entries"]) > 1:
            for pid in self.crew:
                self.award(pid, "clockwork")
        if perfect and (self.wave >= 2 or self.rush):
            self.moment(f"🌟 Perfect wave {self.wave + 1}: {got}/{sent}!", "good", "good")

    def final_scores(self):
        return {pid: self.delivered for pid in getattr(self, "crew", ())}

    def view(self, p):
        now = self.room.paused or time.time()
        playing = self.room.phase == "playing"
        can_edit = playing and not (self.room.paused or p.spectator or p.eliminated) and p.id in self.crew
        spec = self.spec()
        upcoming = [
            {"entry": e, "target": target, "beat": b}
            for (b, e, target) in self.wave_spawns[self.spawned:]
        ]
        cells = [
            {"x": x, "y": y, **tile}
            for (x, y), tile in sorted(self.grid.items())
        ]
        return {"switchyard": {
            "cols": COLS,
            "rows": ROWS,
            "wave": self.wave + 1,
            "waves": None if self.rush else len(WAVES),
            "rush": self.rush,
            "rushWave": self.wave - len(WAVES) + 1 if self.wave >= len(WAVES) else 0,
            "record": getattr(self.room, "switch_rush_best", 0) if self.rush else None,
            "rockfall": getattr(self, "rockfall_at", None) if self.stage == "build" else None,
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
            "upcoming": upcoming[:6],
            "upcomingCount": len(upcoming),
            "delivered": self.delivered,
            "total": None if self.rush else TOTAL,
            "strikes": self.strikes,
            "goal": PARTY_GOAL if self.party else None,
            "streak": self.streak,
            "bestStreak": self.best_streak,
            "feedback": self.feedback,
            "lastEdit": self.last_edit,
            "won": self.won,
            "canEdit": can_edit,
        }}
