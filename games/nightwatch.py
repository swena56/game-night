"""🏮 Night Watch: an original hidden-movement game. One thief creeps through a sleeping town, looting houses and
slipping out by a gate; everyone else is a guard with a torch. The thief's position is secret: guards go on
noise (running is loud), torch sightings and the windows that light up when a house is robbed."""
import random
from collections import deque

from .base import Game, GameError

BEAM = 5          # how far a torch reaches along a street
COLLAR = 1        # a torch that finds the thief this close is a catch, not just a sighting
QUIET, RUN = 2, 3  # the thief's steps: up to QUIET without a sound, exactly RUN is heard
DIRS = {"n": (-1, 0), "s": (1, 0), "w": (0, -1), "e": (0, 1)}
SECTOR_NAMES = [["north-west", "north", "north-east"], ["west", "middle", "east"], ["south-west", "south", "south-east"]]


def make_town(size, houses, rng):
    """Streets every 4th row and column, 3×3 blocks between them. Each block gets a house on its street side and
    maybe an alley through it. Returns rows of '.' street, '#' building, 'H' house, 'G' gate."""
    grid = [["." if r % 4 == 0 or c % 4 == 0 else "#" for c in range(size)] for r in range(size)]
    blocks = [(br, bc) for br in range(1, size - 1, 4) for bc in range(1, size - 1, 4)]
    spots = []
    for br, bc in blocks:
        if rng.random() < 0.45:  # an alley through the middle of the block
            if rng.random() < 0.5:
                for c in range(bc, bc + 3):
                    grid[br + 1][c] = "."
            else:
                for r in range(br, br + 3):
                    grid[r][bc + 1] = "."
        edge = [(r, c) for r in range(br, br + 3) for c in range(bc, bc + 3)
                if grid[r][c] == "#" and (r in (br, br + 2) or c in (bc, bc + 2))]
        spots.append(rng.choice(edge))
    for r, c in rng.sample(spots, min(houses, len(spots))):
        grid[r][c] = "H"
    last = size - 1
    q1, q3 = 4, last - 4
    for r, c in ((0, q3), (last, q1), (q1, 0), (q3, last)):
        grid[r][c] = "G"
    return ["".join(row) for row in grid]


class NightWatch(Game):
    id = "nightwatch"
    category = "party"
    name = "Night Watch"
    icon = "🏮"
    blurb = "One secret thief, a town full of guards with torches. Loot the houses and slip out a gate, or get collared."
    howto = [
        "One player is the 🦹 thief and moves in secret; everyone else is a 💂 guard everyone can see.",
        "Thief: creep up to 2 steps quietly, or run 3 and the whole town hears footsteps in your part of town.",
        "💨 Smoke step: once per heist, the thief can pop smoke to run 3 squares silently without giving away their sector.",
        "Step into a house to rob it (its windows light up for all to see). Rob enough, then escape by a 🚪 gate.",
        "Guards: walk up to 2 steps (3 for a lone guard), then shine your torch down a street.",
        "A guard who walks into the thief, or shines a torch on them from next door, makes the catch. Further off it's a sighting. Dawn wins it for the guards too.",
    ]
    min_players, max_players = 2, 6
    badges = {**Game.badges,
              "ghost": ("👻", "Ghost", "Escape as the thief without ever being seen by a torch"),
              "collar": ("🔦", "Collar", "Catch the thief yourself")}
    settings_schema = {
        "town": ("Town", [(13, "Village (9 blocks)"), (17, "Town (16 blocks)")], 13),
        "loot": ("Houses to rob", [(2, "2 (quick)"), (3, "3"), (4, "4 (bold)")], 3),
        "dawn": ("Dawn after", [(12, "12 rounds"), (16, "16 rounds"), (20, "20 rounds")], 16),
        "heists": ("Heists", [("each", "Everyone is the thief once"), (1, "One heist")], "each"),
    }

    # -- setup

    def start(self, seated, rng):
        self.rng = rng
        rng.shuffle(seated)
        self.seats = [p.id for p in seated]
        for p in seated:
            p.g.score = 0
        self.thieves = list(self.seats) if self.s["heists"] == "each" else [self.seats[0]]
        self.heist_no = 0
        self.gone = set()   # players who left; still in room.players while on_leave runs (#563)
        self.new_heist()

    def here(self, pid):
        return pid in self.room.players and pid not in getattr(self, "gone", ())

    def new_heist(self):
        r, rng = self.room, self.rng
        self.heist_no += 1
        self.size = n = int(self.s["town"])
        self.need = int(self.s["loot"])
        self.grid = make_town(n, self.need + 3, rng)
        self.thief = self.thieves[self.heist_no - 1]
        self.guards = [pid for pid in self.seats if pid != self.thief and self.here(pid)]
        mid = [(4 * i, 4 * j) for i in range(1, n // 4) for j in range(1, n // 4)]
        mid.sort(key=lambda q: abs(q[0] - n // 2) + abs(q[1] - n // 2))
        self.gpos = {pid: list(mid[k % len(mid)]) for k, pid in enumerate(self.guards)}
        corners = [(0, 0), (0, n - 1), (n - 1, 0), (n - 1, n - 1)]
        self.tpos = list(rng.choice(corners))
        self.looted, self.sightings, self.noise, self.beams, self.trails = [], [], [], {}, {}
        self.pins = {}
        self.thief_route = [{"rc": list(self.tpos), "round": 0, "loud": False, "path": [list(self.tpos)]}]
        self.smoke = True
        self.seen_ever = False
        self.round = 1
        self.belief = {tuple(c) for c in corners}   # where the thief could be, from public clues only (bots, hints)
        self.order = [self.thief] + self.guards
        self.step = 0
        self.done = None
        tn = r.players[self.thief].name
        heists = f" · heist {self.heist_no} of {len(self.thieves)}" if len(self.thieves) > 1 else ""
        r.add_log(f"🏮 Night falls{heists}. {tn} is the 🦹 thief: rob {self.need} houses and slip out a gate before dawn "
                  f"(round {self.s['dawn']}). The thief starts in a corner.", "big")
        self.moment(f"🦹 {tn} is the thief!", "cool", "whoosh")
        self.mark_round()
        r.begin_turn(self.thief)

    # -- map helpers

    def cell(self, rc):
        r, c = rc
        return self.grid[r][c] if 0 <= r < self.size and 0 <= c < self.size else "#"

    def walkable(self, rc):
        return self.cell(rc) != "#"

    def nbrs(self, rc):
        r, c = rc
        for dr, dc in DIRS.values():
            q = (r + dr, c + dc)
            if self.walkable(q):
                yield q

    def bfs(self, start, limit=99, blocked=()):
        """{cell: (distance, previous cell)} from start, not through `blocked` cells."""
        start = tuple(start)
        seen = {start: (0, None)}
        dq = deque([start])
        while dq:
            u = dq.popleft()
            d = seen[u][0]
            if d >= limit:
                continue
            for v in self.nbrs(u):
                if v not in seen and v not in blocked:
                    seen[v] = (d + 1, u)
                    dq.append(v)
        return seen

    @staticmethod
    def path_to(tree, dest):
        out = []
        while dest is not None:
            out.append(dest)
            dest = tree[dest][1]
        return out[::-1]

    def beam(self, origin, d):
        """Cells a torch lights from `origin` towards d: along open street, stopped by buildings and houses."""
        dr, dc = DIRS[d]
        r, c = origin
        out = []
        for _ in range(BEAM):
            r, c = r + dr, c + dc
            if self.cell((r, c)) in "#H":
                break
            out.append((r, c))
        return out

    def sector(self, rc):
        third = self.size / 3
        return min(2, int(rc[0] // third)), min(2, int(rc[1] // third))

    def guard_steps(self):
        return 3 if len(self.guards) == 1 else 2

    def guard_cells(self):
        return {tuple(v) for v in self.gpos.values()}

    # -- actions

    def act(self, p, a):
        if self.done:
            raise GameError("This heist is over.")
        t = a.get("type")
        if t == "pin" and p.id in self.guards:
            to = a.get("to")
            if to is None:
                self.pins.pop(p.id, None)
            else:
                self.pins[p.id] = list(self.parse(to))
            return
        self.require_turn(p)
        if t == "sneak" and p.id == self.thief:
            return self.sneak(p, a.get("to"), bool(a.get("smoke")))
        if t == "patrol" and p.id in self.guards:
            return self.patrol(p, a.get("to"), a.get("dir"))
        raise GameError("Unknown action.")

    def parse(self, to):
        if not (isinstance(to, list) and len(to) == 2 and all(isinstance(x, int) and not isinstance(x, bool) for x in to)):
            raise GameError("Pick a square on the map.")
        if not self.walkable(to):
            raise GameError("That's not a street or a house.")
        return tuple(to)

    def sneak(self, p, to, smoke=False):
        r = self.room
        dest = self.parse(to) if to is not None else tuple(self.tpos)
        tree = self.bfs(self.tpos, RUN, blocked=self.guard_cells())
        if dest not in tree:
            raise GameError(f"The thief moves up to {RUN} squares, and never through a guard.")
        dist = tree[dest][0]
        if smoke and not getattr(self, "smoke", False):
            raise GameError("You already used your smoke step this heist.")
        used_smoke = bool(smoke)
        if used_smoke:
            self.smoke = False
        loud = dist > QUIET and not used_smoke
        path = self.path_to(tree, dest)
        self.tpos = list(dest)
        self.thief_route.append({"rc": list(dest), "round": self.round, "loud": loud, "smoke": used_smoke, "path": [list(c) for c in path]})
        # the guards' picture: a quiet move is <= QUIET; smoke is <= RUN anywhere; a run is == RUN in a sector
        if used_smoke:
            grow = {v for b in self.belief for v in self.bfs(b, RUN)}
            r.add_log("💨 A smoke bomb pops somewhere in the dark! The thief slips away silently.", "power")
        elif loud:
            grow = {v for b in self.belief for v, (d, _) in self.bfs(b, RUN).items() if d == RUN}
            sr, sc = self.sector(dest)
            grow = {v for v in grow if self.sector(v) == (sr, sc)}
            self.noise.append([sr, sc, self.round])
            r.add_log(f"👂 Running footsteps in the {SECTOR_NAMES[sr][sc]} of town!", "question")
        else:
            grow = {v for b in self.belief for v, (d, _) in self.bfs(b, RUN).items() if d <= QUIET}
            r.add_log("🤫 The thief creeps on… not a sound." if dist else "🤫 The thief holds still… not a sound.")
        self.belief = grow - self.guard_cells() or grow
        if self.cell(dest) == "H" and list(dest) not in self.looted:
            self.looted.append(list(dest))
            p.g.score += 2
            self.belief = {dest}
            left = self.need - len(self.looted)
            r.add_log(f"💡 Lights go on in a house! The thief robbed it ({len(self.looted)}/{self.need}).", "power")
            self.moment("💡 A house is robbed!" if left > 0 else "💰 The thief has the loot: watch the gates!", "bad", "alarm")
        elif self.cell(dest) == "G" and len(self.looted) >= self.need:
            return self.escape(p)
        self.next_turn()

    def patrol(self, p, to, d):
        r = self.room
        if d not in DIRS:
            raise GameError("Point your torch north, south, east or west.")
        here = tuple(self.gpos[p.id])
        dest = self.parse(to) if to is not None else here
        tree = self.bfs(here, self.guard_steps())
        if dest not in tree:
            raise GameError(f"Guards walk up to {self.guard_steps()} squares.")
        path = self.path_to(tree, dest)
        self.gpos[p.id] = list(dest)
        self.trails[p.id] = [list(c) for c in path]
        thief = tuple(self.tpos)
        if thief in path:
            return self.caught(p, f"🚨 {p.name} walks right into the thief!")
        lit = self.beam(dest, d)
        self.beams[p.id] = [list(c) for c in lit]
        if thief in lit:
            k = lit.index(thief) + 1
            if k <= COLLAR:
                return self.caught(p, f"🔦 {p.name}'s torch pins the thief {k} step{'s' if k > 1 else ''} away. Collared!")
            self.sightings.append([thief[0], thief[1], self.round])
            self.seen_ever = True
            self.belief = {thief}
            r.add_log(f"🔦 {p.name} spots the thief in torchlight, {k} squares off!", "power")
            self.moment(f"🔦 {p.name} spots the thief!", "good", "tag")
        else:
            self.belief -= set(path) | set(lit)
            if not self.belief:  # can't happen with honest clues; start over from anywhere unseen
                self.belief = {(i, j) for i in range(self.size) for j in range(self.size) if self.walkable((i, j))} - set(lit)
            r.add_log(f"💂 {p.name} patrols and shines a torch {dict(n='north', s='south', e='east', w='west')[d]}.")
        self.next_turn()

    def next_turn(self):
        r = self.room
        while True:
            self.step += 1
            if self.step >= len(self.order):
                self.step = 0
                self.round += 1
                self.beams, self.trails = {}, {}
                if self.round > int(self.s["dawn"]):
                    return self.dawn()
            pid = self.order[self.step]
            if pid in r.players and (pid == self.thief or pid in self.guards):
                self.pins.pop(pid, None)
                return r.begin_turn(pid)

    # -- endings

    def caught(self, by, text):
        r = self.room
        self.done = "caught"
        for pid in self.guards:
            if pid in r.players:
                r.players[pid].g.score += 4 if pid == by.id else 2
        self.award(by, "collar")
        r.add_log(text, "big")
        self.moment(f"🚨 {by.name} catches the thief!", "good", "fanfare")
        self.end_heist()

    def escape(self, p):
        r = self.room
        self.done = "escaped"
        p.g.score += 5
        if not self.seen_ever:
            self.award(p, "ghost")
        r.add_log(f"🚪 {p.name} slips out of town with the loot of {len(self.looted)} houses!", "big")
        self.moment(f"🦹 {p.name} escapes!", "bad", "fanfare")
        self.end_heist()

    def dawn(self):
        r = self.room
        self.done = "dawn"
        for pid in self.guards:
            if pid in r.players:
                r.players[pid].g.score += 2
        r.add_log(f"🌅 Dawn breaks! The thief is stuck in town at {self.tpos[0] + 1}·{self.tpos[1] + 1}; the guards win the night.", "big")
        self.moment("🌅 Dawn! The guards win the night.", "good", "fanfare")
        self.end_heist()

    def end_heist(self):
        r = self.room
        while self.heist_no < len(self.thieves) and not self.here(self.thieves[self.heist_no]):
            self.heist_no += 1  # their thief left: skip that heist
        if self.heist_no < len(self.thieves) and len([p for p in self.seats if self.here(p)]) >= 2:
            return self.new_heist()
        ranked = sorted((r.players[i] for i in self.seats if self.here(i)), key=lambda q: -q.g.score)
        text = " · ".join(f"{q.name} {q.g.score}" for q in ranked)
        if len(ranked) > 1 and ranked[0].g.score == ranked[1].g.score:
            return r.finish(None, f"🤝 Tie at the top! {text}", draw=True)
        r.finish(ranked[0] if ranked else None, f"🏆 {ranked[0].name} wins Night Watch! {text}" if ranked else "Everyone left.")

    def final_scores(self):
        return {pid: self.room.players[pid].g.score for pid in self.seats if self.here(pid)}

    def on_timeout(self):
        p = self.room.players[self.room.turn]
        self.room.add_log(f"⏰ {p.name} ran out of time and stays put.", "power")
        if p.id == self.thief:
            self.sneak(p, None)
        else:
            self.patrol(p, None, "n")

    def on_leave(self, p):
        r = self.room
        r.add_log(f"{p.name} left the game.")
        p.eliminated = True
        self.gone = getattr(self, "gone", set()) | {p.id}
        if p.id in self.guards:
            self.guards.remove(p.id)
            self.gpos.pop(p.id, None)
            self.pins.pop(p.id, None)
        if p.id == self.thief or not self.guards:
            self.done = "left"
            r.add_log("🏮 The heist is called off.", "big")
            return self.end_heist()
        if r.turn == p.id:
            self.next_turn()  # the next seat in order takes over

    # -- views

    def meta(self, p):
        if not hasattr(p.g, "score"):
            return ""
        role = "🦹" if p.id == getattr(self, "thief", None) else "💂"
        return f"{role} {p.g.score} pts"

    def view(self, p):
        is_thief = p.id == self.thief
        over = self.room.phase == "over" or self.done
        hint = self.room.hints_ok() and not is_thief
        routes = {}
        if self.room.phase == "playing" and self.room.turn == p.id and p.id in self.gpos and not is_thief:
            tree = self.bfs(self.gpos[p.id], self.guard_steps())
            routes = {f"{r},{c}": [list(cell) for cell in self.path_to(tree, (r, c))] for r, c in tree}
        return {"nightwatch": {
            "size": self.size, "grid": self.grid, "need": self.need, "looted": self.looted,
            "round": self.round, "dawn": int(self.s["dawn"]), "heist": self.heist_no, "heists": len(self.thieves),
            "thief": self.thief, "guards": self.gpos, "beams": self.beams, "trails": self.trails,
            "sightings": self.sightings[-6:], "noise": self.noise[-3:], "sectorNames": SECTOR_NAMES,
            "me": list(self.tpos) if is_thief or over else None,
            "thiefRoute": self.thief_route if is_thief or over else None,
            "smoke": getattr(self, "smoke", False) if is_thief else False,
            "pins": {} if is_thief and not over else getattr(self, "pins", {}),
            "guardSteps": self.guard_steps(), "beamLen": BEAM, "collar": COLLAR, "quiet": QUIET, "run": RUN,
            "routes": routes,
            "maybe": sorted(list(c) for c in self.belief) if hint and len(self.belief) <= 60 else None,
            "spread": len(self.belief),
        }}

    # -- bots (fair: guards use only the public `belief`; the thief knows only what any thief sees)

    def bot_turn(self, p):
        if p.id == self.thief:
            return self.sneak(p, list(self.thief_choice(p)))
        dest, d = self.guard_choice(p)
        self.patrol(p, list(dest), d)

    def guard_choice(self, p):
        here = tuple(self.gpos[p.id])
        tree = self.bfs(here, self.guard_steps())
        level = p.bot or "normal"
        if self.rng.random() < {"easy": 0.4, "normal": 0.15}.get(level, 0):
            return self.rng.choice(list(tree)), self.rng.choice(list(DIRS))
        B = self.belief
        if level == "hard" and len(B) > 6:  # guard the houses still to rob and the gates once the loot is in
            goals = [(i, j) for i in range(self.size) for j in range(self.size)
                     if (self.cell((i, j)) == "H" and [i, j] not in self.looted)
                     or (self.cell((i, j)) == "G" and len(self.looted) >= self.need)]
        else:
            goals = []
        best, best_score = (here, "n"), -1e9
        for dest in tree:
            path = set(self.path_to(tree, dest))
            far = self.bfs(dest)
            reach = [far[b][0] for b in B if b in far] or [0]
            base = 6 * len(path & B) / max(1, len(B)) - 0.15 * sum(reach) / len(reach)
            if goals:
                base -= 0.08 * min(far.get(g, (30,))[0] for g in goals)
            for d in DIRS:
                lit = self.beam(dest, d)
                score = base + 3 * len(set(lit) & B) / max(1, len(B)) + self.rng.random() * {"easy": 0.6, "normal": 0.9}.get(level, 0.05)
                if score > best_score:
                    best, best_score = (dest, d), score
        return best

    def thief_choice(self, p):
        level = p.bot or "normal"
        here = tuple(self.tpos)
        tree = self.bfs(here, RUN, blocked=self.guard_cells())
        if len(self.looted) >= self.need:
            goals = [(i, j) for i in range(self.size) for j in range(self.size) if self.cell((i, j)) == "G"]
        else:
            goals = [(i, j) for i in range(self.size) for j in range(self.size)
                     if self.cell((i, j)) == "H" and [i, j] not in self.looted]
        gdist = [self.bfs(g) for g in self.gpos.values()]
        def danger(c):
            out = 0.0
            for gp, gd in zip(self.gpos.values(), gdist):
                dist = gd.get(c, (30,))[0]
                out += max(0, self.guard_steps() + 3 - dist) ** 2
                if self.cell(c) != "H" and (c[0] == gp[0] or c[1] == gp[1]) and dist <= BEAM + self.guard_steps():
                    out += 4  # on a straight street a torch could sweep
            if self.cell(c) == "H":
                out *= 0.6  # torches can't see inside
            return out
        # pick the goal that is close for the thief and far from the guards
        mine = self.bfs(here, blocked=self.guard_cells())
        goal = min(goals, key=lambda g: mine.get(g, (99,))[0] + (0 if level == "easy" else
                    0.5 * max(0, 8 - min(gd.get(g, (30,))[0] for gd in gdist))), default=here)
        to_goal = self.bfs(goal)
        best, best_score = here, -1e9
        for c, (d, _) in tree.items():
            progress = to_goal.get(c, (40,))[0]
            score = -3 * progress - (0.4 if level == "easy" else 1.5) * danger(c) - (2.5 if d > QUIET else 0)
            if c == goal:
                score += 25
            score += self.rng.random() * (6 if level == "easy" else 0.8 if level == "normal" else 0.3)
            if score > best_score:
                best, best_score = c, score
        return best
