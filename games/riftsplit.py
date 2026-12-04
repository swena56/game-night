"""Rift Split: an original take on the classic "wall in the bouncing balls" puzzle-arcade genre.

Every player has their own glowing field with bouncing orbs. Tap a spot to grow a wall from it in both
directions (horizontal or vertical). A wall half that an orb strikes while it is still growing shatters and costs a
life; a half that reaches a barrier locks in. When the wall is done, every pocket with no orb inside is sealed off.
Seal the goal % of the field to clear the level. Each level runs on a clock that gets tighter as levels climb: beat
it for a bonus, or the orbs speed up in steps until you clear. The server owns the physics (fixed grid, circle-vs-cell collisions)
and streams each field to every browser."""
import json
import math
import os
import random
import threading
import time
from uuid import uuid4

from .base import Game, GameError

DAILY_FILE = os.environ.get("RIFTSPLIT_DAILY_FILE") or os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data",
    "riftsplit-daily" + ("" if os.environ.get("PORT", "8000") == "8000" else f"-{os.environ['PORT']}") + ".json")
DAILY_KEEP = 10
_daily_lock = threading.Lock()


def read_daily_board(today):
    """Today's best Rift Split runs, highest score first."""
    try:
        with open(DAILY_FILE) as f:
            data = json.load(f)
        return data["runs"] if data.get("date") == today else []
    except (OSError, ValueError, KeyError, TypeError):
        return []


def record_daily_run(today, name, score, level):
    """Record a player's daily run (one try per name per day) and return the updated board."""
    with _daily_lock:
        runs = read_daily_board(today)
        if any(r.get("name") == name for r in runs):
            return runs
        runs.append({"name": name, "score": score, "level": level})
        runs.sort(key=lambda r: (-r["score"], -r["level"]))
        del runs[DAILY_KEEP:]
        try:
            os.makedirs(os.path.dirname(DAILY_FILE), exist_ok=True)
            tmp = DAILY_FILE + ".tmp"
            with open(tmp, "w") as f:
                json.dump({"date": today, "runs": runs}, f)
            os.replace(tmp, DAILY_FILE)
        except OSError:
            pass
        return runs

W, H = 40, 24
GOAL = 0.75        # kept for the layout default; the real target climbs with the level


def level_goal(level):
    return min(0.85, 0.51 + 0.01 * level)   # L1 52%, L10 61%, L20 71%, L30 81%, L34+ 85%: a very slow climb


def orb_count(level):
    return min(MAX_ORBS, 2 + (level - 1) // 4)   # an extra orb every 4 levels: 2,2,2,2,3,... cap 11 at L37


def start_lives(level):
    return min(MAX_LIVES, 3 + (level - 1) // 4)   # 3 lives at L1, one more every 4 levels, cap 6 at L13
RADIUS = 0.42
GROW = 15.0              # wall cells per second at level 1


def grow_speed(level):
    return max(12.0, GROW - 0.1 * (level - 1))   # a gentle slowdown: 15 at L1, 12 floor from L31
STEP = 1 / 60
CLEAR_PAUSE = 2.6
SLOW_SECS, SLOW_FACTOR = 8.0, 0.45
MAX_LEVEL = 99
MAX_LIVES = 6
MAX_WALLS = 2       # two walls may grow at once, on lines that don't cross
MAX_SPEED = 11.0
MAX_ORBS = 11       # late stages stay readable: orbs and starting lives stop growing
NEAR = 0.8          # an orb this close to a growing tip (cells) counts as a near miss
CLOSE_BONUS = 25
HOLD_SECS = 2.1     # a 3-2-1 before every level, orbs frozen
BOT = {"easy": (1.6, 2), "normal": (0.9, 8), "hard": (0.6, 22)}   # seconds between walls, candidates to simulate
# #2178 more fun: the splitter orb, a fast orb that joins mid-level (warned first), the wall-speed pickup, the bonus
# pocket, dividing every orb into its own pocket, limited walls
SPLIT_LEVEL, SPLIT_WARN, SPLIT_AT, SPLIT_SLOW = 4, 10.0, 13.0, 0.75
FAST_LEVEL, FAST_WARN, FAST_AT, FAST_X = 7, 12.0, 15.0, 1.35
FAST_GROW, FAST_SECS = 1.6, 10.0
POCKET, POCKET_PTS = 3, 200
DIVIDE_PTS = 300
PRACTICE_SPEED = 3.6


RUSH_EVERY, RUSH_STEP, RUSH_MAX = 10.0, 0.08, 0.6   # overtime: every 10 s the orbs get 8% faster, up to +60%
TIME_BONUS = 10                                     # points per second left on the clock, times the level


def level_time(level):
    return max(45, 92 - 2 * level)   # 90 s at level 1, tightening to 45 s from level 24


def rush_at(over):
    """How much faster the orbs move, `over` seconds past the level's time."""
    return 1 + min(RUSH_MAX, RUSH_STEP * (1 + int(over // RUSH_EVERY))) if over > 0 else 1.0


def ball_speed(level):
    if 1 <= level <= 3:
        return (4.9, 5.7, 6.5)[level - 1]
    return min(MAX_SPEED, 6.5 + 0.12 * (level - 3))   # +0.12 per level, cap 11 at L41


class Board:
    timed, elapsed, rush = False, 0.0, 1.0   # boards saved before the level clock run without one

    mode = "classic"           # #2178: "practice" (one slow orb, no lives lost) or "walls" (a few walls a level)

    def __init__(self, rng, level=1, score=0, timed=True, mode="classic"):
        self.timed = timed
        self.mode = mode
        self.total_sealed, self.best_streak, self.lost_lives, self.divides = 0, 0, 0, 0
        self.rng = rng
        self.score = score
        self.rev = 0
        self.sent = -1
        self.sim = False
        self.streak = 0
        self.shield = 0
        self.slow_until = 0.0
        self.event = ""
        self.event_id = 0
        self.state = "play"
        self.until = 0.0
        self.bot_at = 0.0
        self.departed = False
        self.setup(level)

    # ----- level setup -----
    def setup(self, level):
        self.level = level
        self.split_warned = self.fast_warned = False
        self.age = 0.0
        self.elapsed, self.rush = 0.0, 1.0
        self.slow_until = 0.0   # a slow sealed just before the clear ends with the level (#545)
        self.lives = start_lives(level)
        self.walls_left = 4 + (level + 1) // 2 if self.mode == "walls" else None   # 🧱 #2178.7
        self.fast_until = 0.0
        self.divided = False
        self.split_done = self.fast_done = False
        self.hold = 0.0
        self.holding = False
        self.grid = [bytearray(W) for _ in range(H)]
        self.filled = 0
        self.walls = []
        self.state = "play"
        speed = ball_speed(level) if self.mode != "practice" else PRACTICE_SPEED
        self.grow = grow_speed(level)
        self.balls = []
        used_cells = set()
        for _ in range(orb_count(level) if self.mode != "practice" else 1):
            ang = self.rng.uniform(0.35, 1.2) + self.rng.choice((0, 1.57, 3.14, 4.71))
            vx, vy = speed * math.cos(ang), speed * math.sin(ang)
            bx = by = 0.0
            for _attempt in range(40):
                bx, by = self.rng.uniform(2, W - 2), self.rng.uniform(2, H - 2)
                cell = (int(bx // 1), int(by // 1))
                if cell not in used_cells and all(math.hypot(bx - ox, by - oy) >= 1.1 for ox, oy, *_ in self.balls):
                    break
            used_cells.add((int(bx // 1), int(by // 1)))
            self.balls.append([bx, by, vx, vy, 0])
        if level >= SPLIT_LEVEL and self.mode != "practice" and self.balls:   # ✂️ one orb will split in two
            self.balls[0][4] = 1
        self.pickups = []
        kinds = ("slow", "shield") if level < 9 else (("slow",) if level % 2 else ("shield",))   # fewer power-ups from L9
        if level >= 5 and level % 2:   # a heart to seal in, worth a life back, every other level
            kinds = (*kinds, "heart")
        if 2 <= level < 9:   # ⚡ #2178.4 walls grow faster for a while (later levels keep their fewer power-ups)
            kinds = (*kinds, "fast")
        for kind in kinds:
            px = py = 3
            for _attempt in range(50):
                px, py = self.rng.randrange(3, W - 3), self.rng.randrange(3, H - 3)
                if (px, py) not in used_cells:
                    break
            used_cells.add((px, py))
            self.pickups.append([px, py, kind])
        # 🎯 #2178.17 the bonus pocket: seal all of it (a different spot every level)
        self.pocket = None
        for _attempt in range(40):
            px, py = self.rng.randrange(2, W - 2 - POCKET), self.rng.randrange(2, H - 2 - POCKET)
            if not any((px <= x < px + POCKET and py <= y < py + POCKET) for x, y in used_cells):
                self.pocket = [px, py]
                break
        self.rev += 1

    @property
    def pct(self):
        return self.filled / (W * H)

    def emit(self, name):
        self.event = name
        self.event_id += 1

    # ----- collisions -----
    def solid(self, x, y):
        cx, cy = int(x // 1), int(y // 1)
        return not (0 <= cx < W and 0 <= cy < H) or bool(self.grid[cy][cx])

    def blocked(self, x, y, r=RADIUS):
        return (self.solid(x - r, y - r) or self.solid(x + r, y - r)
                or self.solid(x - r, y + r) or self.solid(x + r, y + r))

    def _unstick_ball(self, b):
        """Nudge an orb whose center is inside a newly sealed cell to the nearest free cell center."""
        cx, cy = int(b[0] // 1), int(b[1] // 1)
        if 0 <= cx < W and 0 <= cy < H and not self.grid[cy][cx]:
            return
        best = None
        for r in range(1, 5):
            for dy in range(-r, r + 1):
                for dx in range(-r, r + 1):
                    nx, ny = cx + dx, cy + dy
                    if self.free(nx, ny):
                        d2 = (nx + 0.5 - b[0]) ** 2 + (ny + 0.5 - b[1]) ** 2
                        if best is None or d2 < best[0]:
                            best = (d2, nx + 0.5, ny + 0.5)
            if best is not None:
                b[0], b[1] = best[1], best[2]
                return

    def _step_ball(self, b, dt):
        self._unstick_ball(b)
        nx = b[0] + b[2] * dt
        lead_x = nx + (RADIUS if b[2] >= 0 else -RADIUS)
        if self.blocked(nx, b[1]) and (not self.blocked(b[0], b[1]) or self.solid(lead_x, b[1])):
            b[2] = -b[2]
        else:
            b[0] = nx
        ny = b[1] + b[3] * dt
        lead_y = ny + (RADIUS if b[3] >= 0 else -RADIUS)
        if self.blocked(b[0], ny) and (not self.blocked(b[0], b[1]) or self.solid(b[0], lead_y)):
            b[3] = -b[3]
        else:
            b[1] = ny

    def move_ball(self, b, dt):
        dist = math.hypot(b[2] * dt, b[3] * dt)
        if dist > 0.35:
            n = math.ceil(dist / 0.35)
            sub_dt = dt / n
            for _ in range(n):
                self._step_ball(b, sub_dt)
        else:
            self._step_ball(b, dt)

    # ----- walls -----
    def free(self, cx, cy):
        return 0 <= cx < W and 0 <= cy < H and not self.grid[cy][cx]

    def line_cells(self):
        """Cells on the lines of walls that are still growing: a second wall may not cross them."""
        occ = set()
        for w in self.walls:
            for half in w["h"]:
                if half["st"] != "dead":
                    occ.update(self.half_cells(w, half))
        return occ

    def can_place(self, cx, cy):
        return (self.state == "play" and not self.holding and len(self.walls) < MAX_WALLS and self.free(cx, cy)
                and (cx, cy) not in self.line_cells() and getattr(self, "walls_left", None) != 0)

    def place(self, cx, cy, vertical):
        if not self.can_place(cx, cy):
            return False
        halves = []
        occ = self.line_cells()
        for d in (-1, 1):
            n = 0
            while True:
                k = (cy if vertical else cx) + (-n if d < 0 else n + 1)
                cell = (cx, k) if vertical else (k, cy)
                if not self.free(*cell) or cell in occ:
                    break
                n += 1
            halves.append({"d": d, "room": n, "len": 0.0, "st": "grow" if n else "done"})
        self.walls.append({"v": bool(vertical), "cx": cx, "cy": cy, "h": halves})
        if getattr(self, "walls_left", None) is not None and not self.sim:
            self.walls_left -= 1
        return True

    def half_rect(self, w, half):
        c = w["cy"] if w["v"] else w["cx"]
        lo, hi = (c + 1 - half["len"], c + 1) if half["d"] < 0 else (c + 1, c + 1 + half["len"])
        return (w["cx"], w["cx"] + 1, lo, hi) if w["v"] else (lo, hi, w["cy"], w["cy"] + 1)

    def half_cells(self, w, half):
        c = w["cy"] if w["v"] else w["cx"]
        for i in range(half["room"]):
            k = c - i if half["d"] < 0 else c + 1 + i
            yield (w["cx"], k) if w["v"] else (k, w["cy"])

    def step_wall(self, w, dt, now=0.0):
        c = w["cy"] if w["v"] else w["cx"]
        for half in w["h"]:
            if half["st"] != "grow":
                continue
            free_room = 0
            for i in range(half["room"]):
                k = c - i if half["d"] < 0 else c + 1 + i
                cx, cy = (w["cx"], k) if w["v"] else (k, w["cy"])
                if not self.free(cx, cy):
                    break
                free_room += 1
            if free_room < half["room"]:
                half["room"] = free_room
                half["len"] = min(half["len"], free_room)
            half["len"] = min(half["room"], half["len"] + self.grow * dt * (FAST_GROW if now < getattr(self, "fast_until", 0) else 1.0))
            rx0, rx1, ry0, ry1 = self.half_rect(w, half)
            for b in self.balls:
                if rx0 - RADIUS < b[0] < rx1 + RADIUS and ry0 - RADIUS < b[1] < ry1 + RADIUS:
                    half["st"] = "dead"
                    self.hit()
                    break
            else:
                if not self.sim and half["len"] < half["room"] and any(
                        rx0 - RADIUS - NEAR < b[0] < rx1 + RADIUS + NEAR and ry0 - RADIUS - NEAR < b[1] < ry1 + RADIUS + NEAR
                        for b in self.balls):
                    w["near"] = True   # an orb grazed the growing tip and missed
                if half["len"] >= half["room"]:
                    for x, y in self.half_cells(w, half):
                        if not self.grid[y][x]:   # another wall's seal may have filled it already
                            self.grid[y][x] = 1
                            self.filled += 1
                    half["st"] = "done"
                    self.rev += 1   # (#558) the client stops drawing a done half: send the grid that now holds it
        if all(h["st"] != "grow" for h in w["h"]):
            self.walls.remove(w)
            before = self.event_id
            self.seal(now)
            if w.get("near") and not self.sim and self.event == "seal" and self.event_id != before \
                    and all(h["st"] == "done" for h in w["h"]):
                self.score += CLOSE_BONUS   # a close call that still sealed: small bonus and a callout
                self.emit("close")

    def hit(self):
        self.streak = 0
        if self.sim:
            self.lost = True
            return
        if self.shield:
            self.shield = 0
            self.emit("shield")
        elif getattr(self, "mode", "classic") == "practice":   # 🧪 practice: a broken wall costs nothing
            self.emit("hit")
        else:
            self.lives -= 1
            self.lost_lives = getattr(self, "lost_lives", 0) + 1
            self.emit("hit")

    def seal(self, now=0.0):
        """Fill every pocket that holds no orb. Returns how many cells were sealed."""
        seen = [bytearray(W) for _ in range(H)]
        keep = {(int(b[1] // 1), int(b[0] // 1)) for b in self.balls}
        sealed = []
        for sy in range(H):
            for sx in range(W):
                if self.grid[sy][sx] or seen[sy][sx]:
                    continue
                region, stack, alive = [], [(sy, sx)], False
                seen[sy][sx] = 1
                while stack:
                    y, x = stack.pop()
                    region.append((y, x))
                    alive = alive or (y, x) in keep
                    for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                        if 0 <= ny < H and 0 <= nx < W and not self.grid[ny][nx] and not seen[ny][nx]:
                            seen[ny][nx] = 1
                            stack.append((ny, nx))
                if not alive:
                    sealed.extend(region)
        for y, x in sealed:
            self.grid[y][x] = 1
        self.filled += len(sealed)
        self.captured = len(sealed)
        if sealed and not self.sim:
            self.rev += 1
            self.streak += 1
            self.total_sealed = getattr(self, "total_sealed", 0) + len(sealed)
            self.best_streak = max(getattr(self, "best_streak", 0), self.streak)
            mult = min(5, 1 + self.streak // 2)
            self.score += len(sealed) * 10 * mult
            if len(sealed) >= (150 if self.level < 9 else 200):   # a giant seal earns a life back, or a score bonus at max lives
                if self.lives < MAX_LIVES:
                    self.lives += 1
                    self.emit("life")
                else:
                    self.score += 500 * mult
                    self.emit("big")
            else:
                self.emit("big" if len(sealed) >= 90 else "seal")
        elif sealed:
            self.rev += 1
        if not self.sim:
            self.collect(now)
            self.extras_after_seal(keep)
        return len(sealed)

    def extras_after_seal(self, keep):
        """🎯 the bonus pocket sealed whole; 🧩 every orb alone in a pocket of its own."""
        pk = getattr(self, "pocket", None)
        if pk and all(self.grid[pk[1] + dy][pk[0] + dx] for dy in range(POCKET) for dx in range(POCKET)):
            self.pocket = None
            self.score += POCKET_PTS * self.level
            self.emit("pocket")
        if len(self.balls) >= 2 and not getattr(self, "divided", False):
            seen, regions = {}, 0
            for (cy, cx) in keep:
                if (cy, cx) in seen or self.grid[cy][cx]:
                    continue
                regions += 1
                stack = [(cy, cx)]
                seen[(cy, cx)] = regions
                while stack:
                    y, x = stack.pop()
                    for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                        if 0 <= ny < H and 0 <= nx < W and not self.grid[ny][nx] and (ny, nx) not in seen:
                            seen[(ny, nx)] = regions
                            stack.append((ny, nx))
            owners = [seen.get((int(b[1] // 1), int(b[0] // 1))) for b in self.balls]
            if None not in owners and len(set(owners)) == len(self.balls):
                self.divided = True
                self.divides = getattr(self, "divides", 0) + 1
                self.score += DIVIDE_PTS * self.level
                self.emit("divide")

    def collect(self, now=0.0):
        """A pickup is yours once its cell is solid: sealed in, or under the wall line itself."""
        for p in list(self.pickups):
            if self.grid[p[1]][p[0]]:
                self.pickups.remove(p)
                if p[2] == "heart":
                    self.lives = min(MAX_LIVES, self.lives + 1)
                    self.emit("life")
                elif p[2] == "shield":
                    self.shield = 1
                    self.emit("shield+")
                elif p[2] == "fast":
                    self.fast_until = now + FAST_SECS
                    self.emit("fast")
                else:
                    self.slow_until = now + SLOW_SECS
                    self.emit("slow")

    # ----- clock -----
    def step(self, dt, now):
        if self.state != "play":
            return
        if not self.sim and now < self.hold:
            self.holding = True
            return
        self.holding = False
        scale = SLOW_FACTOR if now < self.slow_until else 1.0
        if self.timed and not self.sim:
            self.elapsed += dt
            rush = rush_at(self.elapsed - level_time(self.level))
            if rush > self.rush:
                self.rush = rush
                self.emit("rush")
        scale *= self.rush
        if not self.sim:
            self.orb_events()
        for b in self.balls:
            self.move_ball(b, dt * scale)
        for w in list(self.walls):
            if self.state == "play":
                self.step_wall(w, dt, now)
        if getattr(self, "walls_left", None) == 0 and not self.walls and self.pct < level_goal(self.level):
            self.lives = 0   # 🧱 out of walls short of the goal
        if self.lives <= 0:
            self.state = "over"
            self.walls = []
            self.emit("over")
        elif self.pct >= level_goal(self.level):
            self.state = "clear"
            self.walls = []
            self.until = now + CLEAR_PAUSE
            # #677: the clear's bonuses, line by line, for the level-clear card
            bits = [["Level " + str(self.level), 500 * self.level], ["❤️ Lives × " + str(self.lives), 250 * self.lives]]
            if self.timed:
                secs = int(max(0.0, level_time(self.level) - self.elapsed))
                if secs:
                    bits.append([f"⏱ {secs}s to spare", secs * TIME_BONUS * self.level])
            over = max(0, int((self.pct - level_goal(self.level)) * 100))   # overshoot bonus: every % past the goal
            if over:
                bits.append([f"🎯 {over}% past the goal", over * 40])
            self.score += sum(v for _, v in bits)
            self.clear_bits = bits
            self.emit("clear")

    def orb_events(self):
        """✂️ the splitter warns, then splits; ⚡ a fast orb is announced, then joins. Timed by the level's own clock."""
        t = getattr(self, "elapsed", 0.0) if self.timed else getattr(self, "age", 0.0)
        if not self.timed:
            self.age = t + STEP
        sp = next((b for b in self.balls if len(b) > 4 and b[4] == 1), None)
        if sp and not getattr(self, "split_warned", False) and t >= SPLIT_WARN:
            self.split_warned = True
            self.emit("split-warn")
        if sp and t >= SPLIT_AT:
            sp[4] = 0
            sp[2], sp[3] = sp[2] * SPLIT_SLOW, sp[3] * SPLIT_SLOW
            self.balls.append([sp[0], sp[1], -sp[2], sp[3], 0])
            self.divided = False
            self.emit("split")
        if self.level >= FAST_LEVEL and self.mode != "practice" and not getattr(self, "fast_done", False):
            if t >= FAST_WARN and not getattr(self, "fast_warned", False):
                self.fast_warned = True
                self.emit("fast-warn")
            if t >= FAST_AT:
                self.fast_done = True
                spot = self.biggest_free()
                if spot:
                    v = ball_speed(self.level) * FAST_X
                    a = self.rng.uniform(0.4, 1.1) + self.rng.choice((0, 1.57, 3.14, 4.71))
                    self.balls.append([spot[0] + 0.5, spot[1] + 0.5, v * math.cos(a), v * math.sin(a), 2])
                    self.divided = False
                    self.emit("fast-orb")

    def biggest_free(self):
        """A cell in the middle-ish of the open field, clear of every orb."""
        free = [(x, y) for y in range(2, H - 2) for x in range(2, W - 2) if self.free(x, y)
                and all(math.hypot(x + 0.5 - b[0], y + 0.5 - b[1]) > 3 for b in self.balls)]
        return self.rng.choice(free) if free else None

    def next_level(self, now=0.0):
        self.setup(self.level + 1)
        self.hold = now + HOLD_SECS
        self.holding = True

    # ----- bots -----
    def probe(self, cx, cy, vertical):
        """Dry-run a wall at (cx, cy): returns score (cells + pickup value), or -1 if an orb breaks it."""
        if not self.can_place(cx, cy):
            return -1
        sim = Board.__new__(Board)
        sim.__dict__ = dict(self.__dict__)
        sim.sim = True
        sim.holding = False
        sim.lost = False
        sim.grid = [bytearray(r) for r in self.grid]
        sim.balls = [list(b) for b in self.balls]
        sim.walls = []
        sim.captured = 0
        if not sim.place(cx, cy, vertical):
            return -1
        for _ in range(210):
            sim.step(STEP, 0.0)
            if sim.lost:
                return -1
            if not sim.walls:
                break
        bonus = 0
        for px, py, kind in self.pickups:
            if sim.grid[py][px] and not self.grid[py][px]:
                if kind == "heart":
                    bonus += 180 if self.lives <= 2 else (90 if self.lives < MAX_LIVES else 10)
                elif kind == "shield":
                    bonus += 80 if not self.shield else 15
                else:
                    bonus += 70
        return sim.captured + bonus

    def bot_move(self, level):
        """Choose a wall: sample free cells and test both orientations, keeping the highest-value safe cut."""
        _, tries = BOT[level]
        occ = self.line_cells()
        free_cells = [(x, y) for y in range(H) for x in range(W) if self.free(x, y) and (x, y) not in occ]
        if not free_cells:
            return False
        spots = self.rng.sample(free_cells, min(len(free_cells), max(tries, 1)))
        if not tries:
            x, y = spots[0]
            return self.place(x, y, self.rng.random() < 0.5)
        best, best_score = None, 0
        for x, y in spots:
            for v in (False, True):
                got = self.probe(x, y, v)
                if got > best_score:
                    best, best_score = (x, y, v), got
        if best:
            return self.place(*best)
        return False

    # ----- wire format -----
    def grid_str(self):
        return "".join("".join("1" if c else "0" for c in row) for row in self.grid)

    def public(self, now, full=False):
        def wire(w):
            return [int(w["v"]), w["cx"], w["cy"]] + [v for h in w["h"] for v in (round(h["len"], 2), h["room"], "x" if h["st"] == "dead" else h["st"][0])]
        walls = wire(self.walls[0]) if self.walls else []
        walls2 = wire(self.walls[1]) if len(self.walls) > 1 else []
        out = {"lv": self.level, "lives": self.lives, "score": self.score, "pct": round(self.pct, 4), "goal": level_goal(self.level), "st": self.state,
               "b": [[round(b[0], 2), round(b[1], 2)] for b in self.balls], "w": walls, "w2": walls2,
               "p": self.pickups, "gr": self.grow, "mu": min(5, 1 + self.streak // 2), "sk": self.streak,
               "hd": max(0, round(self.hold - now, 1)), "sh": self.shield, "slow": max(0, round(self.slow_until - now, 1)),
               "ev": [self.event_id, self.event], "rev": self.rev,
               "tl": math.ceil(level_time(self.level) - self.elapsed) if self.timed else None, "rush": round(self.rush, 2),
               "bk": [b[4] if len(b) > 4 else 0 for b in self.balls], "pk": getattr(self, "pocket", None),
               "wl": getattr(self, "walls_left", None), "fast": max(0, round(getattr(self, "fast_until", 0) - now, 1)),
               "mode": getattr(self, "mode", "classic"),
               "rc": [getattr(self, "total_sealed", 0), getattr(self, "best_streak", 0), getattr(self, "lost_lives", 0), getattr(self, "divides", 0)]}
        if self.state == "clear":
            out["cb"] = getattr(self, "clear_bits", [])
        if full:
            out["g"] = self.grid_str()
        return out


class RiftSplit(Game):
    id = "riftsplit"
    solo_bots = 0
    name = "Rift Split"
    category = "action"
    icon = "🔷"
    min_players, max_players = 1, 6
    replayable = False
    blurb = "Grow glowing walls to wall in the bouncing orbs. Seal enough of the field before they break your wall."
    howto = [
        "Press and hold a spot to preview the line, slide to aim, and let go to grow a wall both ways from it (click on a computer). Tap the ↔ / ↕ buttons, press Space, or right-click to switch direction. You can start a second wall while the first is still growing.",
        "While a wall is growing (you can have two at once, on lines that don't cross), an orb that touches either half shatters that half and costs a life. A half that reaches a barrier locks in solid.",
        "When a wall finishes, every pocket with no orb inside is sealed. Seal the goal % of the field (it rises slowly each level, from 52%) to clear the level; each level adds an orb, and a life.",
        "⏱ Each level has a time limit that tightens as you climb (90 s down to 45 s). Beat it for bonus points; once it runs out the orbs get 8% faster every 10 seconds (up to +60%) until you clear the level.",
        "Chain clean seals for a score multiplier. Seal a 🛡️ to block one hit, or a ⏳ to slow every orb for a few seconds. Everyone plays their own field; the highest score wins.",
    ]

    settings_schema = {
        "clock": ("⏱ Level clock", [(1, "On: the orbs speed up when time runs out"), (0, "Off: take your time")], 1),
        "daily": ("📅 Field", [(0, "🎲 Random"), (1, "📅 Today's daily field (same seed, leaderboard)")], 0),
        # #2178
        "mode": ("Mode", [("classic", "Classic"), ("walls", "🧱 Limited walls: a few walls a level, use them well"),
                          ("practice", "🧪 Practice: one slow orb, no lives lost")], "classic"),
    }
    record_defaults = {"mode": "classic"}   # #2178

    def start(self, seated, rng):
        self.rng = rng
        timed = bool(self.s.get("clock", 1))
        self.daily = bool(self.s.get("daily", 0))
        self.today = time.strftime("%Y-%m-%d", time.gmtime()) if self.daily else ""
        self.daily_board = read_daily_board(self.today) if self.daily else []
        seed_val = f"riftsplit {self.today}" if self.daily else None
        mode = self.s.get("mode", "classic") if self.s.get("mode") in ("classic", "walls", "practice") else "classic"
        self.boards = {p.id: Board(random.Random(seed_val if self.daily else rng.random()), timed=timed, mode=mode) for p in seated}
        self.run = uuid4().hex
        self.frames = 0
        self.last = time.time()
        for b in self.boards.values():
            b.hold = self.last + HOLD_SECS
            b.holding = True
        self.solo = len(seated) == 1 and not seated[0].bot
        self.room.turn = self.room.deadline = None

    def on_input(self, p, a):
        if self.room.phase != "playing":
            raise GameError("Game is paused or over.")
        board = self.boards.get(p.id)
        if board is None or p.eliminated:
            raise GameError("You're watching this game.")
        x, y, v = a.get("x"), a.get("y"), a.get("v")
        if type(x) is not int or type(y) is not int or type(v) is not bool:
            raise GameError("Invalid wall.")
        if not (0 <= x < W and 0 <= y < H):
            raise GameError("Out of bounds.")
        if not board.place(x, y, v):
            if board.holding:
                raise GameError("Get ready!")
            if len(board.walls) >= MAX_WALLS:
                raise GameError("Two walls are already growing.")
            raise GameError("Cannot place a wall there.")

    def frame(self, now):
        dt = min(0.05, max(0.0, now - self.last))
        self.last = now
        steps = max(1, round(dt / STEP))
        for pid, board in self.boards.items():
            if board.departed:
                continue
            player = self.room.players.get(pid)
            for _ in range(steps):
                board.step(dt / steps, now)
            if board.state == "clear" and now >= board.until:
                board.next_level(now)
            if player and player.bot and board.state == "play" and len(board.walls) < MAX_WALLS and now >= board.bot_at:
                board.bot_move(player.bot if player.bot in BOT else "normal")
                board.bot_at = now + BOT[player.bot if player.bot in BOT else "normal"][0]
        self.frames += 1
        if self.complete():
            return True
        if self.frames % 2 == 0:
            self.room.push_fast(self.snapshot(now))
            for b in self.boards.values():
                if b.rev != b.sent:
                    b.regrid = 3   # (#558) a phone can miss a coalesced push: repeat a changed grid a few times
                elif getattr(b, "regrid", 0):
                    b.regrid -= 1
                b.sent = b.rev
        return False

    def complete(self):
        live = [(pid, b) for pid, b in self.boards.items() if not b.departed and pid in self.room.players]
        if any(b.state != "over" for _, b in live):
            return False
        if not live:
            self.room.finish(None, "Everyone left.")
            return True
        if getattr(self, "daily", False):
            for pid, b in live:
                player = self.room.players.get(pid)
                if player and not player.bot:
                    self.daily_board = record_daily_run(self.today, player.name, b.score, b.level)
        best = max(b.score for _, b in live)
        winners = [self.room.players[pid] for pid, b in live if b.score == best]
        if len(winners) == 1:
            who = winners[0]
            self.room.finish(who, f"{who.name} scores {best:,}!" if self.solo else f"{who.name} wins with {best:,}!")
        else:
            self.room.finish(None, f"Tied at {best:,}!", draw=True)
        return True

    def on_leave(self, p):
        board = self.boards[p.id]
        board.departed = p.eliminated = True
        self.complete()

    def final_scores(self):
        return {pid: b.score for pid, b in self.boards.items() if not b.departed}

    def meta(self, p):
        b = getattr(self, "boards", {}).get(p.id)
        return f"Lv {b.level} · {b.score:,}" if b else ""

    def snapshot(self, now, full=False):
        every = full or self.frames % 30 == 0
        return {"rift": self.run, "tick": self.frames,
                "boards": {pid: b.public(now, every or b.rev != b.sent or getattr(b, "regrid", 0) > 0) for pid, b in self.boards.items() if not b.departed}}

    def view(self, p):
        board = self.boards.get(p.id)
        out = {**self.snapshot(time.time(), True), "layout": {"w": W, "h": H, "goal": GOAL},
               "solo": self.solo, "me": p.id if board and not board.departed else None}
        if getattr(self, "daily", False):
            out["daily"] = {"date": self.today, "board": list(getattr(self, "daily_board", [])[:5])}
        return {"riftsplit": out}
