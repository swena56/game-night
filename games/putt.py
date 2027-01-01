"""Putt Party: an original mini-golf game on generated holes.

Each hole is a winding fairway of square tiles from the tee to the cup, walled in, with some of:
round bumpers, square posts, a sand trap (slow), a slope (pushes the ball), a hill or a bowl (the
ball rolls off the hump or into the dip), and a pond off to the side (a stroke penalty, back to where
you hit from). Everyone plays the same hole, one stroke each in turn; balls
pass through each other. Fewest strokes over the round wins.

Physics runs on the server in 2D (x across, y up the course, one unit per tile) at 240 steps a second,
and each putt's path is sent to every browser to play back, like Billiards."""
import math
import random
import re
import time

from .base import Game, GameError

COLS, ROWS = 6, 9
BALL, CUP = 0.06, 0.1
DT = 1 / 240
ROLL, SAND = 0.85, 3.2         # deceleration, units/s²
SLOPE = 0.9                    # slope acceleration, units/s²
HILL_G = 4.0                   # how hard the ground's tilt pulls on a hill or in a bowl
HIT_MIN = 0.35                 # an impact slower than this isn't worth a flash on screen
FRINGE, LONG = 1.4, 2.2        # longer grass slows the ball more (fairway ROLL, sand SAND)
FRICTION = {"sand": SAND, "fringe": FRINGE, "long": LONG}
RAMP_G = 1.6                   # a ramp's uphill pull, units/s²
BANK = 0.38                    # a corner bank's size: how far along each side it starts
ROUND = 0.22                   # (#368) every other outer corner of the course is rounded off to this radius
ROCK_BOUNCE = 0.45
MILL_OMEGA = 2 * math.pi / 5   # a windmill turns once every 5 seconds
MILL_BLOCK = 0.32              # radians either side of straight down that a blade fills the doorway
MILL_DOOR = 0.17               # half the doorway's width
WALL_BOUNCE, BUMPER_BOUNCE = 0.75, 0.9
MAX_SPEED = 4.6
CUP_SPEED = 2.0                # faster than this and the ball lips out
FRAME = 8                      # record every 8th step (30 fps)
MAX_STEPS = 240 * 14
STROKE_CAP = 8          # the default stroke limit
DAILY_HOLES = 3
SETTLE_MOVE = 0.004     # (#390) a ball that has moved less than this in 3/4 s has settled, slope or not
BOT_RAMP = True     # (#1136) bots try firm putts straight at a ramp
PIN_SPEED, PIN_STEPS, PIN_MOVE = 0.012, 24, 0.00005   # (#1135) nearly still for 0.1 s: pinned to a wall
RECENT_SHOTS = 4        # (#389) putts kept for browsers to replay in order
SAFETY_CAP = 20         # with no limit (#68), a hole still ends here so a lost ball can't stall the game
LONG_PUTT = 3.5                # 🚀 holing out from at least this far (units) takes a stroke off
BANK_KINDS, BANK_HITS = ("wall", "bumper", "post", "mill", "rock"), 3   # 🏀 holing out after this many bounces is a bank shot
# #2169 gadgets (an option, so course codes and the daily course stay as they were)
CONVEYOR = 1.4                 # ➡️ a conveyor's push, units/s²
BRIDGE_PERIOD = 4.0            # 🌉 a bridge over a stream is down half of every 4 s (a drawbridge: 70%)
PULSE_RATE, PULSE_GROW = 2.2, 0.6   # 💓 a pulsing bumper swells to 1.6× its size and back
SPRING_PERIOD = 3.0            # 🦘 a springboard's height comes and goes
PLANK_HALF = 0.16              # 🪵 the shortcut plank across a stream: this far either side of its line
SKINS = ("plain", "stripe", "gold", "glow", "rainbow")


def bridge_down(b, t):
    """Is bridge b = [cx, cy, period, phase, style] down (crossable) at time t?"""
    u = ((t + b[3]) % b[2]) / b[2]
    return u < (0.7 if b[4] == "draw" else 0.5)


def pulse_r(b, t):
    return b[2] * (1 + PULSE_GROW * (0.5 + 0.5 * math.sin(PULSE_RATE * t + b[3])))


def spring_h(sp, t):
    """0..1: how high a springboard throws the ball right now."""
    return 0.5 + 0.5 * math.sin(2 * math.pi * t / SPRING_PERIOD + sp[2])


def add_gadgets(hole, rng):
    """#2169: on straight stretches of the fairway, a ➡️ conveyor, a 🌉 bridge (or drawbridge) over a stream, a 💓
    pulsing bumper and a 🦘 springboard; and where the fairway doubles back, a 🪵 plank across a stream as a risky
    shortcut. Never on the tee, the cup, or a tile that already holds something."""
    path = [tuple(c) for c in hole["path"]]
    cells = {tuple(c) for c in hole["cells"]}
    kinds = {tuple(map(int, k.split(","))): v for k, v in hole["kinds"].items()}
    busy = set(kinds) | {tuple(m) for m in hole.get("mills", [])} | {path[0], path[-1]}
    busy |= {(math.floor(o[0]), math.floor(o[1])) for k in ("bumpers", "posts", "rocks") for o in hole.get(k, [])}
    busy |= {(h[0], h[1]) for h in hole.get("hills", [])} | {(b[0], b[1]) for b in hole.get("banks", [])}
    free = [k for k in range(1, len(path) - 1) if path[k] not in busy]
    rng.shuffle(free)
    out = {"conveyors": [], "bridges": [], "pulsers": [], "springs": [], "planks": []}

    def take(straight_only=False):
        for k in list(free):
            if path[k] in busy or k + 1 >= len(path):
                continue
            if straight_only and not (path[k - 1][0] == path[k + 1][0] or path[k - 1][1] == path[k + 1][1]):
                continue
            free.remove(k)
            busy.add(path[k])
            return k
        return None
    # the bridge first: it needs a straight stretch, the rest go anywhere free
    kb = take(True)
    k = take()
    if k is not None:
        a, b = path[k], path[k + 1]
        out["conveyors"].append([a[0], a[1], b[0] - a[0], b[1] - a[1]])
    k = kb
    if k is not None:
        c = path[k]
        kinds[c] = "water"
        out["bridges"].append([c[0], c[1], BRIDGE_PERIOD, round(rng.uniform(0, BRIDGE_PERIOD), 2), rng.choice(("slide", "draw"))])
    k = take()
    if k is not None:
        c = path[k]
        out["pulsers"].append([c[0] + 0.5, c[1] + 0.5, 0.11, round(rng.uniform(0, 6.28), 2)])
    k = take()
    if k is not None:
        c = path[k]
        out["springs"].append([c[0], c[1], round(rng.uniform(0, 6.28), 2)])
    pairs = [(k, j) for k in range(len(path)) for j in range(k + 3, min(len(path), k + 9))]
    for k, j in pairs:
        a, d = path[k], path[j]
        if abs(a[0] - d[0]) + abs(a[1] - d[1]) == 2 and (a[0] == d[0] or a[1] == d[1]):
            m = ((a[0] + d[0]) // 2, (a[1] + d[1]) // 2)
            if m not in cells and 0 <= m[0] < COLS and 0 <= m[1] < ROWS:
                cells.add(m)
                kinds[m] = "water"
                out["planks"].append([m[0], m[1], "x" if a[1] == d[1] else "y"])
                break
    hole = dict(hole)
    hole["cells"] = sorted(cells)
    hole["kinds"] = {f"{x},{y}": v for (x, y), v in kinds.items()}
    hole.update(out)
    return hole
HOLE_PAUSE = 4.0               # seconds to read the hole's scores, after the last putt has rolled


def walk_path(rng, tries=400):
    """A random tee-to-cup path of cells, bottom row to top row, never doubling back. (#1133: at most `tries`
    walks; then a plain path straight up the middle with a jog, which always qualifies.)"""
    for _ in range(tries):
        x, y = rng.randrange(COLS), 0
        path, seen = [(x, y)], {(x, y)}
        while y < ROWS - 1 and len(path) < 30:
            opts = [(x, y + 1)] * 3 + [(x - 1, y), (x + 1, y)]
            opts = [(a, b) for a, b in opts if 0 <= a < COLS and (a, b) not in seen]
            if not opts:
                break
            x, y = rng.choice(opts)
            path.append((x, y))
            seen.add((x, y))
        if y == ROWS - 1 and len(path) >= 8:
            return path
    x = COLS // 2
    path = [(x, y) for y in range(ROWS // 2)] + [(x + 1, ROWS // 2 - 1)] + [(x + 1, y) for y in range(ROWS // 2, ROWS)]
    return path


def straight_up(path, k):
    """Does the path run straight up through cell k (in from below, out above)?"""
    return 0 < k < len(path) - 1 and path[k - 1] == (path[k][0], path[k][1] - 1) and path[k + 1] == (path[k][0], path[k][1] + 1)


# course styles (#70): how often each feature turns up. "classic" is the original mix.
STYLES = {
    "classic": {"jump": 0.45, "mill": 0.5, "pond": 0.75, "ponds": 1, "bumpers": (1, 3), "hills": (0, 1, 1, 2), "posts": (0, 1, 1, 2), "rocks": (0, 1, 1)},
    "water": {"jump": 0.9, "mill": 0.3, "pond": 0.95, "ponds": 3, "bumpers": (1, 2), "hills": (0, 1), "posts": (0, 1), "rocks": (0, 1)},
    "obstacles": {"jump": 0.3, "mill": 0.95, "pond": 0.5, "ponds": 1, "bumpers": (2, 4), "hills": (0, 1), "posts": (1, 2, 2), "rocks": (1, 1, 2)},
    "hills": {"jump": 0.35, "mill": 0.3, "pond": 0.6, "ponds": 1, "bumpers": (0, 2), "hills": (2, 3, 3, 4), "posts": (0, 1), "rocks": (0, 1)},
}
THEMES = ("day", "sunset", "night", "autumn")  # each hole's sky and scenery in the browser; looks only


def make_hole(rng, style="classic"):
    if style == "mixed":  # a different style each hole
        style = rng.choice(list(STYLES))
    st = STYLES.get(style, STYLES["classic"])
    path = walk_path(rng)
    cells = set(path)
    for (x, y) in path[1:-1]:  # widen the fairway here and there
        if rng.random() < 0.35:
            nb = rng.choice([(x - 1, y), (x + 1, y)])
            if 0 <= nb[0] < COLS:
                cells.add(nb)
    narrow = lambda c: (c[0] - 1, c[1]) not in cells and (c[0] + 1, c[1]) not in cells
    mid = path[2:-2]
    kinds = {}
    # a jump: a ramp, then a stream across the fairway to clear (too slow and you land in the water)
    jump = [k for k in range(2, len(path) - 3) if straight_up(path, k) and straight_up(path, k + 1) and narrow(path[k]) and narrow(path[k + 1])]
    if jump and rng.random() < st["jump"]:
        k = rng.choice(jump)
        kinds[path[k]], kinds[path[k + 1]] = "ramp", "water"
    # a windmill over a straight, narrow stretch: its blades sweep down through the doorway in turn
    mills = []
    spots = [path[k] for k in range(2, len(path) - 2) if straight_up(path, k) and narrow(path[k]) and path[k] not in kinds
             and kinds.get(path[k - 1]) is None and kinds.get(path[k + 1]) is None]
    if spots and rng.random() < st["mill"]:
        mills.append(rng.choice(spots))
    busy = set(kinds) | set(mills)
    free_mid = [c for c in mid if c not in busy]
    if free_mid and rng.random() < 0.8:
        kinds[rng.choice(free_mid)] = "sand"
    slope = None
    free_mid = [c for c in mid if c not in kinds and c not in mills]
    if len(free_mid) > 2 and rng.random() < 0.7:
        c = rng.choice(free_mid)
        kinds[c] = "slope"
        slope = rng.choice([(1, 0), (-1, 0), (0, -1)])
    # a pond: a cell off the fairway, touching it
    edge = [(x + dx, y + dy) for x, y in path[2:-1] for dx, dy in ((1, 0), (-1, 0)) if 0 <= x + dx < COLS]
    edge = [c for c in edge if c not in cells]
    if edge and rng.random() < st["pond"]:
        for w in rng.sample(edge, min(len(edge), st["ponds"])):
            cells.add(w)
            kinds[w] = "water"
    busy = set(kinds) | set(mills)
    bumpers = []
    for c in rng.sample(mid, min(len(mid), rng.randint(*st["bumpers"]))):
        if c not in busy:
            bumpers.append((c[0] + rng.uniform(0.3, 0.7), c[1] + rng.uniform(0.3, 0.7), rng.choice((0.1, 0.13, 0.16))))
    in_cell = lambda objs: {(math.floor(o[0]), math.floor(o[1])) for o in objs}
    # rolling ground: a hump or a bowl filling a whole tile (flat at its edges, so tiles still meet)
    hills = []
    free = [c for c in mid if c not in busy and c not in in_cell(bumpers)]
    for c in rng.sample(free, min(len(free), rng.choice(st["hills"]))):
        hills.append((c[0], c[1], rng.choice((0.14, 0.14, -0.12))))
    taken = busy | {(h[0], h[1]) for h in hills} | in_cell(bumpers)
    # (#1134) the cells leading into a windmill's doorway or up to a ramp stay clear of posts and rocks
    for k, c in enumerate(path):
        if c in mills or kinds.get(c) == "ramp":
            taken |= {path[j] for j in (k - 1, k + 1) if 0 <= j < len(path)}
    # square posts and rocks: standing on the fairway, off the centre line so there's always a way past
    posts, rocks = [], []
    spots = [c for c in path[2:-2] if c not in taken]
    for c in rng.sample(spots, min(len(spots), rng.choice(st["posts"]))):
        posts.append((c[0] + rng.choice((0.28, 0.72)), c[1] + rng.uniform(0.35, 0.65), 0.09))
    taken |= in_cell(posts)
    spots = [c for c in path[2:-2] if c not in taken]
    for c in rng.sample(spots, min(len(spots), rng.choice(st["rocks"]))):
        rocks.append((c[0] + rng.choice((0.25, 0.75)), c[1] + rng.uniform(0.3, 0.7), rng.choice((0.08, 0.1, 0.12))))
    # banks in the outer corner of a turn: a straight one at 45°, or a curved one
    banks = []
    for k in range(1, len(path) - 1):
        (px, py), (cx, cy), (nx, ny) = path[k - 1], path[k], path[k + 1]
        e, n = (px - cx, py - cy), (nx - cx, ny - cy)
        if e[0] == -n[0] and e[1] == -n[1]:
            continue  # straight on: no corner
        if (cx - e[0], cy - e[1]) in cells or (cx - n[0], cy - n[1]) in cells or (cx, cy) in kinds or (cx, cy) in mills:
            continue  # the outer corner isn't walled in on both sides
        if rng.random() < 0.6:
            banks.append((cx, cy, e[0], e[1], n[0], n[1], rng.choice(("flat", "curve"))))
    # grass: the fairway is mown short; the fringe is longer and the rough off to the side longer still
    for c in cells:
        if c in kinds or c in mills or c == path[0] or c == path[-1]:
            continue
        if c not in path:
            kinds[c] = "long" if rng.random() < 0.65 else "fringe"
        elif rng.random() < 0.15:
            kinds[c] = "fringe"
    tee = (path[0][0] + 0.5, 0.35)
    cup = (path[-1][0] + 0.5, path[-1][1] + 0.55)
    turns = sum((x - px, y - py) != (nx - x, ny - y)
                for (px, py), (x, y), (nx, ny) in zip(path, path[1:], path[2:]))
    par = max(3, min(8, 2 + (len(path) + turns * 2) // 7 + bool(mills) + ("ramp" in kinds.values())))
    return {"par": par, "cells": sorted(cells), "kinds": {f"{x},{y}": k for (x, y), k in kinds.items()}, "slope": slope,
            "bumpers": bumpers, "tee": tee, "cup": cup, "path": path, "hills": hills, "posts": posts,
            "rocks": rocks, "banks": banks, "mills": mills, "style": style, "theme": rng.choice(THEMES)}


COURSE_CODE = re.compile(r"P1-(classic|mixed|water|obstacles|hills|open_meadow|dogleg_links|gauntlet_peaks)-(3|6|9)-([0-9a-f]{8})", re.IGNORECASE)


def parse_course_code(value):
    match = COURSE_CODE.fullmatch(value.strip()) if isinstance(value, str) and len(value) <= 48 else None
    if not match:
        raise GameError("Enter a Putt Party course code in the format P1-style-holes-seed.")
    style, holes, seed = match.groups()
    return style.lower(), int(holes), int(seed, 16)


def daily_course(timestamp):
    date = time.strftime("%Y-%m-%d", time.gmtime(timestamp))
    seed = int(date.replace("-", ""))
    return date, f"P1-mixed-{DAILY_HOLES}-{seed:08x}"


def valid_route(hole):
    path, kinds = hole["path"], hole["kinds"]
    cells = set(hole["cells"])
    if (not path or not 3 <= hole["par"] <= 8 or set(path) - cells
            or any(abs(x - nx) + abs(y - ny) != 1 for (x, y), (nx, ny) in zip(path, path[1:]))):
        return False
    for i, (x, y) in enumerate(path):
        if kinds.get(f"{x},{y}") != "water":
            continue
        if (i < 2 or i + 1 >= len(path) or path[i-2:i+2] != [(x, y-2), (x, y-1), (x, y), (x, y+1)]
                or kinds.get(f"{x},{y-1}") != "ramp"):
            return False
        # Verify the jump using the actual physics from a dry, unobstructed approach.
        approach = (x + 0.5, y - 1.2)
        course = Course(hole)
        hits = []
        simulate(course, approach, math.pi / 2, 1, record=False, hits=hits)
        if not any(h[3] == "land" and h[2] >= y + 1 for h in hits):
            return False
    return True


def generated_hole(rng, style, tries=60):
    """A hole whose route checks out. (#1133: after `tries` rejected holes, the last one with its jump filled in,
    a plain fairway where the ramp and the stream were, so generating never stalls.)"""
    hole = None
    for _ in range(tries):
        hole = make_hole(rng, style)
        if valid_route(hole):
            return hole
    for key, kind in list(hole["kinds"].items()):
        cx, cy = map(int, key.split(","))
        if kind == "ramp" or (kind == "water" and (cx, cy) in hole["path"]):
            del hole["kinds"][key]
    return hole


def _curated(par, path, extra_cells=(), kinds=None, slope=None, bumpers=(), hills=(), posts=(), rocks=(), banks=(), mills=(), style="classic", theme="day"):
    cells = sorted(set(path) | set(extra_cells))
    return {
        "par": par, "cells": cells, "kinds": dict(kinds or {}), "slope": slope,
        "bumpers": list(bumpers), "tee": (path[0][0] + 0.5, 0.35), "cup": (path[-1][0] + 0.5, path[-1][1] + 0.55),
        "path": list(path), "hills": list(hills), "posts": list(posts), "rocks": list(rocks),
        "banks": list(banks), "mills": list(mills), "style": style, "theme": theme,
    }


CURATED_COURSES = {
    "open_meadow": [
        _curated(
            3, [(2, y) for y in range(9)],
            extra_cells=[(1, y) for y in range(1, 9)] + [(3, y) for y in range(1, 9)],
            kinds={"1,4": "fringe", "3,4": "fringe", "1,7": "fringe", "3,7": "fringe"},
            bumpers=[(1.4, 3.5, 0.12), (3.6, 5.5, 0.12)],
            style="open_meadow", theme="day",
        ),
        _curated(
            3, [(2, 0), (2, 1), (2, 2), (3, 2), (3, 3), (3, 4), (3, 5), (3, 6), (3, 7), (3, 8)],
            extra_cells=[(1, 2), (4, 3), (4, 4), (2, 6), (2, 7), (2, 8), (4, 6), (4, 7), (4, 8)],
            kinds={"1,2": "sand", "4,4": "fringe"},
            hills=[(3, 7, -0.12)],
            banks=[(2, 2, 0, -1, 1, 0, "curve")],
            style="open_meadow", theme="sunset",
        ),
        _curated(
            3, [(1, 0), (1, 1), (1, 2), (2, 2), (3, 2), (3, 3), (3, 4), (3, 5), (3, 6), (2, 6), (2, 7), (2, 8)],
            extra_cells=[(1, 7), (1, 8), (3, 7), (3, 8)],
            kinds={"1,7": "fringe", "3,7": "fringe"},
            bumpers=[(2.5, 4.5, 0.12)],
            banks=[(1, 2, 0, -1, 1, 0, "curve"), (3, 2, -1, 0, 0, 1, "curve"), (3, 6, 0, -1, -1, 0, "curve")],
            style="open_meadow", theme="day",
        ),
    ],
    "dogleg_links": [
        _curated(
            3, [(1, 0), (1, 1), (1, 2), (1, 3), (2, 3), (3, 3), (4, 3), (4, 4), (4, 5), (4, 6), (4, 7), (4, 8)],
            extra_cells=[(2, 2), (3, 7)],
            kinds={"2,2": "sand", "3,7": "fringe"},
            posts=[(4.28, 5.5, 0.09)],
            banks=[(1, 3, 0, -1, 1, 0, "curve"), (4, 3, -1, 0, 0, 1, "flat")],
            style="dogleg_links", theme="day",
        ),
        _curated(
            4, [(2, 0), (2, 1), (2, 2), (1, 2), (1, 3), (1, 4), (1, 5), (2, 5), (2, 6), (2, 7), (2, 8)],
            extra_cells=[(3, 2), (3, 3), (3, 4), (3, 5), (4, 3)],
            kinds={"1,3": "sand", "3,3": "slope", "4,3": "water"},
            slope=(-1, 0),
            posts=[(2.72, 6.4, 0.09)],
            style="dogleg_links", theme="autumn",
        ),
        _curated(
            4, [(4, 0), (4, 1), (4, 2), (3, 2), (2, 2), (1, 2), (1, 3), (1, 4), (1, 5), (2, 5), (3, 5), (3, 6), (3, 7), (3, 8)],
            extra_cells=[(4, 3), (2, 6)],
            kinds={"4,3": "water", "2,6": "sand"},
            bumpers=[(2.5, 2.5, 0.14)],
            banks=[(4, 2, 0, -1, -1, 0, "flat"), (1, 2, 1, 0, 0, 1, "curve"), (1, 5, 0, -1, 1, 0, "curve"), (3, 5, -1, 0, 0, 1, "flat")],
            style="dogleg_links", theme="sunset",
        ),
    ],
    "gauntlet_peaks": [
        _curated(
            4, [(2, 0), (2, 1), (2, 2), (2, 3), (2, 4), (2, 5), (3, 5), (3, 6), (3, 7), (3, 8)],
            extra_cells=[(1, 5), (4, 6)],
            kinds={"1,5": "sand", "4,6": "water"},
            hills=[(2, 1, 0.14)],
            bumpers=[(2.7, 5.5, 0.14)],
            rocks=[(3.25, 7.4, 0.1)],
            mills=[(2, 3)],
            style="gauntlet_peaks", theme="night",
        ),
        _curated(
            4, [(2, 0), (2, 1), (2, 2), (2, 3), (2, 4), (2, 5), (2, 6), (2, 7), (2, 8)],
            extra_cells=[(3, 2), (4, 2), (4, 3), (4, 4), (4, 5), (3, 5)],
            kinds={"2,3": "ramp", "2,4": "water", "4,3": "fringe", "4,4": "sand"},
            bumpers=[(2.5, 6.5, 0.15)],
            posts=[(2.28, 7.4, 0.09)],
            style="gauntlet_peaks", theme="sunset",
        ),
        _curated(
            4, [(1, 0), (1, 1), (2, 1), (2, 2), (2, 3), (3, 3), (3, 4), (3, 5), (2, 5), (2, 6), (2, 7), (2, 8)],
            extra_cells=[(4, 4), (1, 6)],
            kinds={"4,4": "water", "1,6": "sand"},
            hills=[(2, 2, 0.14), (3, 4, -0.12)],
            bumpers=[(2.4, 3.4, 0.14), (2.6, 5.5, 0.15)],
            rocks=[(2.75, 6.5, 0.1)],
            banks=[(1, 1, 0, -1, 1, 0, "curve"), (3, 3, -1, 0, 0, 1, "flat")],
            style="gauntlet_peaks", theme="night",
        ),
    ],
}


def curated_hole(style, index):
    holes = CURATED_COURSES[style]
    h = holes[index % len(holes)]
    return {**h, "cells": list(h["cells"]), "kinds": dict(h["kinds"]), "bumpers": list(h["bumpers"]),
            "path": list(h["path"]), "hills": list(h["hills"]), "posts": list(h["posts"]),
            "rocks": list(h["rocks"]), "banks": list(h["banks"]), "mills": list(h["mills"])}


COURSE_INFO = {
    "classic": ("Medium", (3, 4), "Balanced mix of turns, bunkers, and ponds"),
    "mixed": ("Varied", (3, 4), "A different layout style on every hole"),
    "water": ("Hard", (3, 5), "Extra ponds and ramp jumps over water"),
    "obstacles": ("Hard", (3, 5), "Windmills, bumpers, posts, and rocks"),
    "hills": ("Medium", (3, 4), "Sloping greens, humps, and bowls"),
    "open_meadow": ("Easy", (2, 3), "Open greens, gentle bowls, and forgiving banks"),
    "dogleg_links": ("Medium", (3, 4), "Sharp doglegs and alternate hazard routes"),
    "gauntlet_peaks": ("Hard", (3, 5), "Windmill gates, canyon ramp jumps, and tight hazards"),
    "practice": ("Easy", (3, 4), "Fixed practice hole with bank, sand, mill, and jump"),
    "daily": ("Varied", (3, 4), "Daily 3-hole mixed course"),
}


TIMEOUT_LABELS = {
    "autoputt": "Conservative auto-putt",
    "penalty": "+1 penalty stroke",
    "pass": "Pass turn",
}


def course_preview(settings):
    style = settings.get("course", "classic")
    holes = 1 if style == "practice" else (DAILY_HOLES if style == "daily" else int(settings.get("holes", 6)))
    diff, per_hole, summary = COURSE_INFO.get(style, COURSE_INFO["classic"])
    if style in CURATED_COURSES:
        curated = CURATED_COURSES[style]
        par = sum(curated[i % len(curated)]["par"] for i in range(holes))
        low = max(holes, par - (1 if diff == "Easy" else 0))
        high = par + (1 if diff == "Easy" else 2 if diff == "Medium" else 3)
    else:
        par = holes * 3 + (holes // 3 if style in ("water", "obstacles") else 0)
        low, high = holes * per_hole[0], holes * per_hole[1]
    tmode = settings.get("timeout_mode", "autoputt")
    return {"difficulty": diff, "estStrokes": f"{low}–{high}", "par": par, "summary": summary,
            "timeoutMode": tmode, "timeoutLabel": TIMEOUT_LABELS.get(tmode, TIMEOUT_LABELS["autoputt"])}


def practice_hole():
    """A fixed route with a bank, sand, a timed gate, a jump, and a short finishing putt."""
    path = [(2, 0), (2, 1), (3, 1), (3, 2), (3, 3), (3, 4), (3, 5), (3, 6), (3, 7), (3, 8)]
    return {"par": 4, "cells": sorted(path), "path": path, "tee": (2.5, 0.35), "cup": (3.5, 8.55),
            "kinds": {"3,2": "sand", "3,6": "ramp", "3,7": "water"}, "slope": None,
            "bumpers": [], "banks": [(2, 1, 0, -1, 1, 0, "flat")],
            "mills": [(3, 4)], "style": "practice", "theme": "day"}


# Name, goal, tee, and (x, y, radius) for the target.
PRACTICE_DRILLS = {
    "soft": ("Soft putt", "Sink the short putt without hitting a rail.", (3.5, 8.22), (3.5, 8.55, 0.17)),
    "bank": ("Bank shot", "Bounce off a rail and finish inside the marked circle.", (2.55, 1.05), (3.55, 1.55, 0.3)),
    "sand": ("Sand control", "Roll through the sand and stop in the circle on the fairway.", (3.5, 1.72), (3.5, 3.22, 0.32)),
    "windmill": ("Windmill timing", "Time the doorway and stop in the circle beyond it.", (3.5, 3.55), (3.5, 5.25, 0.35)),
    "ramp": ("Ramp speed", "Jump the water and finish in the circle on the far green.", (3.5, 5.8), (3.5, 8.42, 0.36)),
}


def hill_grad(a, u, v):
    """Gradient of a tile's height a·sin²(πu)·sin²(πv) at (u, v) in 0..1: zero at the tile's edges."""
    su, sv = math.sin(math.pi * u), math.sin(math.pi * v)
    return a * math.pi * math.sin(2 * math.pi * u) * sv * sv, a * math.pi * su * su * math.sin(2 * math.pi * v)


def mill_blocked(t):
    """Is a windmill blade down across the doorway at time t? Four blades; one points straight down
    when OMEGA·t + i·π/2 ≡ -π/2."""
    a = (MILL_OMEGA * t + math.pi / 2) % (math.pi / 2)
    return min(a, math.pi / 2 - a) < MILL_BLOCK


class Course:
    """Fast lookups over one hole."""
    def __init__(self, hole):
        self.h = hole
        self.cells = {tuple(c) for c in hole["cells"]}
        self.kinds = {tuple(map(int, k.split(","))): v for k, v in hole["kinds"].items()}
        self.slope = tuple(hole["slope"]) if hole["slope"] else None
        self.bumpers = [tuple(b) for b in hole["bumpers"]]
        self.cup = tuple(hole["cup"])
        self.hills = {(h[0], h[1]): h[2] for h in hole.get("hills", [])}  # older saved holes have none of these
        self.posts = [tuple(b) for b in hole.get("posts", [])]
        self.rocks = [tuple(b) for b in hole.get("rocks", [])]
        self.mills = {tuple(m) for m in hole.get("mills", [])}
        self.conveyors = {(c[0], c[1]): (c[2], c[3]) for c in hole.get("conveyors", [])}
        self.bridges = {(b[0], b[1]): b for b in hole.get("bridges", [])}
        self.pulsers = [tuple(b) for b in hole.get("pulsers", [])]
        self.springs = {(sp[0], sp[1]): sp for sp in hole.get("springs", [])}
        self.planks = {(pk[0], pk[1]): pk[2] for pk in hole.get("planks", [])}
        self.banks = {}
        for cx, cy, ex, ey, nx, ny, shape in hole.get("banks", []):
            corner = (cx + 0.5 - 0.5 * ex - 0.5 * nx, cy + 0.5 - 0.5 * ey - 0.5 * ny)
            self.banks[(cx, cy)] = (corner, (ex, ey), (nx, ny), shape)
        # (#368) the rounded outer corners: where both sides of a tile's corner are walled, the wall curves round it
        # (a corner with a bank keeps the bank). cell -> [(arc centre x, y, sign x, sign y)]
        self.rounds = {}
        for cx, cy in self.cells:
            bank = self.banks.get((cx, cy))
            for sx in (-1, 1):
                for sy in (-1, 1):
                    if (cx + sx, cy) in self.cells or (cx, cy + sy) in self.cells:
                        continue
                    if bank and (sx, sy) == (-(bank[1][0] + bank[2][0]), -(bank[1][1] + bank[2][1])):
                        continue
                    qx, qy = cx + 0.5 + 0.5 * sx, cy + 0.5 + 0.5 * sy
                    self.rounds.setdefault((cx, cy), []).append((qx - ROUND * sx, qy - ROUND * sy, sx, sy))

    def open(self, cx, cy):
        return (cx, cy) in self.cells

    def kind(self, x, y):
        return self.kinds.get((math.floor(x), math.floor(y)))

    def kind_at(self, x, y, t):
        """The ground at (x, y) at time t: a stream with its bridge down, or right on the plank, is fairway."""
        cell = (math.floor(x), math.floor(y))
        k = self.kinds.get(cell)
        if k == "water":
            b = self.bridges.get(cell)
            if b and bridge_down(b, t):
                return None
            ax = self.planks.get(cell)
            if ax and abs((y if ax == "x" else x) - (cell[1] if ax == "x" else cell[0]) - 0.5) <= PLANK_HALF:
                return None
        return k


def simulate(course, pos, angle, power, record=True, hits=None, t0=0.0, others=(), *, min_hit_speed=HIT_MIN):
    """Returns (final position, 'cup' | 'water' | None, frames). Frames are [x, y], or [x, y, z] while the ball
    is in the air or sinking. `others` are balls this one can bump off. With a `hits` list, impacts at or above
    `min_hit_speed` are added as [frame (fractional), x, y, kind, speed]. t0 is the clock time of the putt."""
    x, y = pos
    speed = 0.25 + max(0.0, min(1.0, power)) * (MAX_SPEED - 0.25)
    vx, vy = math.cos(angle) * speed, math.sin(angle) * speed
    frames = [[round(x, 3), round(y, 3)]] if record else []
    cx_, cy_ = course.cup
    air, air_t, air_h = 0.0, 0.0, 0.0   # time left in the air, the jump's length and height

    def hit(step, kind, v, at=None):
        if hits is not None and v > 0 and v >= min_hit_speed:
            hx, hy = at if at is not None else (x, y)
            hits.append([round(step / FRAME + 1, 2), round(hx, 3), round(hy, 3), kind, round(v, 2)])

    def bounce(nxv, nyv, e):
        nonlocal vx, vy
        dot = vx * nxv + vy * nyv
        if dot < 0:
            vx -= (1 + e) * dot * nxv
            vy -= (1 + e) * dot * nyv
        return -dot

    near_cup = False
    rest = []   # (#390) where the ball was every quarter second, to tell a settled ball from a slow one
    pin = []    # (#1135) the last tenth of a second, while nearly still: a ball pinned to a wall stops at once
    sprung = None
    for step in range(MAX_STEPS):
        tn = t0 + step * DT
        k = None if air > 0 else course.kind_at(x, y, tn)
        sp = math.hypot(vx, vy)
        ax = ay = 0.0
        if air <= 0:
            if k == "slope":
                vx += course.slope[0] * SLOPE * DT
                vy += course.slope[1] * SLOPE * DT
            elif k == "ramp":  # uphill: it slows the ball, and rolls a slow one back
                vy -= RAMP_G * DT
            cell = (math.floor(x), math.floor(y))
            cv = course.conveyors.get(cell)
            if cv:   # ➡️
                vx += cv[0] * CONVEYOR * DT
                vy += cv[1] * CONVEYOR * DT
            sp_ = course.springs.get(cell)
            if sp_ and sprung != cell and math.hypot(vx, vy) > 0.4:   # 🦘 thrown up, higher or lower with its rhythm
                sprung = cell
                hgt = spring_h(sp_, tn)
                air = air_t = 0.2 + 0.45 * hgt
                air_h = 0.06 + 0.3 * hgt
                hit(step, "spring", math.hypot(vx, vy))
            elif not sp_:
                sprung = None
            a = course.hills.get(cell)
            if a:  # the ground tilts on a hill or in a bowl: roll downhill
                gx, gy = hill_grad(a, x - cell[0], y - cell[1])
                ax, ay = -HILL_G * gx, -HILL_G * gy
                vx += ax * DT
                vy += ay * DT
            dec = FRICTION.get(k, ROLL) * DT
            sp = math.hypot(vx, vy)  # after the ground's pull: friction mustn't cancel a slope's push from rest
            if sp > 0:
                f = max(0.0, sp - dec) / sp
                vx *= f
                vy *= f
        # move one axis at a time against the walls (cell edges next to closed cells)
        nx = x + vx * DT
        cx, cy = math.floor(x), math.floor(y)
        if vx > 0 and nx + BALL > cx + 1 and not course.open(cx + 1, cy):
            nx = cx + 1 - BALL
            hit(step, "wall", abs(vx), at=(nx, y))
            vx *= -WALL_BOUNCE
        elif vx < 0 and nx - BALL < cx and not course.open(cx - 1, cy):
            nx = cx + BALL
            hit(step, "wall", abs(vx), at=(nx, y))
            vx *= -WALL_BOUNCE
        x = nx
        ny = y + vy * DT
        cx = math.floor(x)
        if vy > 0 and ny + BALL > cy + 1 and not course.open(cx, cy + 1):
            ny = cy + 1 - BALL
            hit(step, "wall", abs(vy), at=(x, ny))
            vy *= -WALL_BOUNCE
        elif vy < 0 and ny - BALL < cy and not course.open(cx, cy - 1):
            ny = cy + BALL
            hit(step, "wall", abs(vy), at=(x, ny))
            vy *= -WALL_BOUNCE
        # off the top of a ramp: into the air, further and higher the faster it goes
        if air <= 0 and course.kind(x, y) == "ramp" and vy > 0 and ny >= cy + 1:
            air = air_t = min(0.75, max(0.12, vy * 0.24))
            air_h = 0.05 + vy * 0.07
        # a windmill's front wall runs across the middle of its tile, with a doorway the blades sweep through
        if (cx, cy) in course.mills or (cx, math.floor(ny)) in course.mills:
            mx, my = (cx, cy) if (cx, cy) in course.mills else (cx, math.floor(ny))
            line = my + 0.5
            crossing = (y + BALL <= line < ny + BALL) if vy > 0 else (ny - BALL < line <= y - BALL) if vy < 0 else False
            if crossing:
                door = abs(x - (mx + 0.5)) < MILL_DOOR - BALL
                blade = door and mill_blocked(t0 + step * DT)
                if not door or blade:
                    ny = line - BALL if vy > 0 else line + BALL
                    hit(step, "mill" if blade else "wall", abs(vy), at=(x, ny))
                    vy = -vy * WALL_BOUNCE
        y = ny
        if not course.open(math.floor(x), math.floor(y)):  # squeezed through a corner: put it back
            x, y = min(max(x, cx + BALL), cx + 1 - BALL), min(max(y, cy + BALL), cy + 1 - BALL)
        # a bank in a turn's outer corner
        bank = course.banks.get((math.floor(x), math.floor(y)))
        if bank:
            (qx, qy), (ex, ey), (nxd, nyd), shape = bank
            if shape == "flat":  # a straight wall at 45° across the corner, BANK from it along each side
                inx, iny = (ex + nxd) / math.sqrt(2), (ey + nyd) / math.sqrt(2)   # its normal, into the tile
                d = (x - qx) * inx + (y - qy) * iny - BANK / math.sqrt(2)
                if d < BALL:
                    x, y = x + (BALL - d) * inx, y + (BALL - d) * iny
                    hit(step, "wall", bounce(inx, iny, WALL_BOUNCE))
            else:  # a curved wall: a quarter circle of radius BANK, touching both sides
                ox, oy = qx + BANK * (ex + nxd), qy + BANK * (ey + nyd)
                if (x - ox) * ex + (y - oy) * ey < 0 and (x - ox) * nxd + (y - oy) * nyd < 0:  # out in the corner, past the centre
                    dx, dy = x - ox, y - oy
                    d = math.hypot(dx, dy)
                    if d > BANK - BALL and d > 1e-9:
                        ux, uy = dx / d, dy / d
                        x, y = ox + ux * (BANK - BALL), oy + uy * (BANK - BALL)
                        hit(step, "wall", bounce(-ux, -uy, WALL_BOUNCE))
        # (#368) a rounded outer corner: past the arc's centre the wall is a quarter circle of radius ROUND
        for ox, oy, sx, sy in course.rounds.get((math.floor(x), math.floor(y)), ()):
            if (x - ox) * sx > 0 and (y - oy) * sy > 0:
                dx, dy = x - ox, y - oy
                d = math.hypot(dx, dy)
                if d > ROUND - BALL and d > 1e-9:
                    ux, uy = dx / d, dy / d
                    x, y = ox + ux * (ROUND - BALL), oy + uy * (ROUND - BALL)
                    hit(step, "wall", bounce(-ux, -uy, WALL_BOUNCE))
        if air <= 0:
            for bx, by, br in course.bumpers:
                dx, dy = x - bx, y - by
                d = math.hypot(dx, dy)
                if d < br + BALL and d > 1e-9:
                    x, y = bx + dx / d * (br + BALL), by + dy / d * (br + BALL)
                    hit(step, "bumper", bounce(dx / d, dy / d, BUMPER_BOUNCE))
            for pb in course.pulsers:   # 💓 its size right now
                bx, by = pb[0], pb[1]
                br = pulse_r(pb, tn)
                dx, dy = x - bx, y - by
                d = math.hypot(dx, dy)
                if d < br + BALL and d > 1e-9:
                    x, y = bx + dx / d * (br + BALL), by + dy / d * (br + BALL)
                    hit(step, "bumper", bounce(dx / d, dy / d, BUMPER_BOUNCE * 1.15))
            for bx, by in others:  # another player's ball (the contact setting): a solid, lively bounce
                dx, dy = x - bx, y - by
                d = math.hypot(dx, dy)
                if d < 2 * BALL and d > 1e-9:
                    x, y = bx + dx / d * 2 * BALL, by + dy / d * 2 * BALL
                    hit(step, "ball", bounce(dx / d, dy / d, 0.8))
            for bx, by, br in course.rocks:  # rocks: lumpy and dead, they soak up the bounce
                dx, dy = x - bx, y - by
                d = math.hypot(dx, dy)
                if d < br + BALL and d > 1e-9:
                    x, y = bx + dx / d * (br + BALL), by + dy / d * (br + BALL)
                    hit(step, "rock", bounce(dx / d, dy / d, ROCK_BOUNCE))
            for px, py, ph in course.posts:  # a square block: bounce off its nearest face or corner
                qx, qy = min(max(x, px - ph), px + ph), min(max(y, py - ph), py + ph)
                dx, dy = x - qx, y - qy
                d = math.hypot(dx, dy)
                if d < BALL:
                    if d > 1e-9:
                        nxv, nyv = dx / d, dy / d
                    else:  # the centre got inside: push out through the nearest face
                        ex_, ey_ = ph - abs(x - px), ph - abs(y - py)
                        nxv, nyv = (math.copysign(1, x - px), 0.0) if ex_ < ey_ else (0.0, math.copysign(1, y - py))
                        qx, qy = (px + nxv * ph, y) if ex_ < ey_ else (x, py + nyv * ph)
                    x, y = qx + nxv * BALL, qy + nyv * BALL
                    hit(step, "post", bounce(nxv, nyv, WALL_BOUNCE))
        z = None
        if air > 0:  # in flight: a parabola over the jump
            air -= DT
            s = 1 - max(0.0, air) / air_t
            z = round(4 * air_h * s * (1 - s), 3)
            if air <= 0:
                hit(step, "land", math.hypot(vx, vy))
        if record and step % FRAME == 0:
            frames.append([round(x, 3), round(y, 3)] if z is None else [round(x, 3), round(y, 3), z])
        if air <= 0 and course.kind_at(x, y, tn) == "water":
            hit(step, "splash", max(HIT_MIN, math.hypot(vx, vy)))
            if record:  # plunge in, slow right down and sink
                for j in range(1, 13):  # a little way on, staying in the water
                    nx_, ny_ = x + vx * 0.008 * (1 - j / 13), y + vy * 0.008 * (1 - j / 13)
                    if course.kind_at(nx_, ny_, tn) == "water":
                        x, y = nx_, ny_
                    frames.append([round(x, 3), round(y, 3), round(-0.02 * j, 3)])
            return (x, y), "water", frames
        sp = math.hypot(vx, vy)
        if air <= 0 and math.hypot(x - cx_, y - cy_) < CUP and sp < CUP_SPEED:
            if record:
                frames.append([round(cx_, 3), round(cy_, 3)])
            return (cx_, cy_), "cup", frames
        at_cup = air <= 0 and math.hypot(x - cx_, y - cy_) < CUP
        if at_cup and not near_cup:
            hit(step, "lip", sp)
        near_cup = at_cup
        # stop when slow, unless the ground is steep enough to keep it rolling (a slope, a ramp, a hillside)
        if air <= 0 and sp < 0.03 and course.kind(x, y) not in ("slope", "ramp") and math.hypot(ax, ay) < ROLL:
            break
        # (#1135) pinned against a wall on a slope or ramp: barely moving for a tenth of a second is settled (a ball
        # turning round on open slope is that slow only for an instant)
        if air <= 0 and sp < PIN_SPEED:
            pin.append((x, y))
            if len(pin) > PIN_STEPS:
                pin.pop(0)
            if len(pin) == PIN_STEPS and max(abs(px - x) + abs(py - y) for px, py in pin) < PIN_MOVE:
                break
        elif pin:
            pin.clear()
        # (#390) ...but a ball held against a wall on a slope or ramp is pulled on and never "slow" by that test: once it
        # has stayed put for SETTLE_SPAN, it has settled (a ball creeping down open ground moves more than that)
        if step % 60 == 0:
            rest.append((x, y))
            if len(rest) > 4:
                rest.pop(0)
            if (air <= 0 and len(rest) == 4 and sp < 0.2
                    and max(math.hypot(px - x, py - y) for px, py in rest) < SETTLE_MOVE):
                break
    if record:
        frames.append([round(x, 3), round(y, 3)])
    return (x, y), None, frames


class Putt(Game):
    id = "putt"
    category = "action"
    howto = [
        "Put your finger on your ball (the ringed one), drag back and let go: the further you drag, the harder the shot. The ball goes the opposite way, like a slingshot.",
        "Drag anywhere else to turn and tilt the view; two fingers (or a right-drag) pan, pinch or the wheel zooms. The camera follows your ball, then swings round behind it. 🎯 does that too, ⛳ shows the whole hole.",
        "⛰️ Humps push the ball aside and bowls pull it in; ⚪ bumpers, ▪️ posts and 🌑 rocks bounce it; long grass slows it.",
        "🌀 Time your putt through the windmill's doorway, and hit the ramp hard enough to clear the stream.",
        "Everyone plays the same hole, one stroke each in turn. Balls pass through each other, unless 🎱 Ball contact is on: then balls in play block and bounce your putt.",
        "🟫 Sand slows the ball, ↗ slopes push it, ⚪ bumpers bounce it, and 💧 water costs a stroke (you replay from where you hit).",
        f"🚀 Long shot (an option, on by default): sink a putt from 3.5 tiles or more away and a stroke comes off your hole (never below 1).",
        "The scorecard shows each hole’s par and stroke count, your running total and the distance of each putt that found the cup.",
        f"Hole out in the fewest strokes. The stroke limit ends your attempts. An unfinished hole with a limit scores the limit or par +1, whichever is higher. With ∞ No limit, ⛳ Pick up takes your strokes +1, and a hole that reaches {SAFETY_CAP} strokes picks you up by itself: it counts {SAFETY_CAP + 1}. Lowest total wins.",
    ]
    name = "Putt Party"
    icon = "⛳"
    blurb = "Mini golf on freshly built 3D holes with bumpers, sand, slopes and water. Fewest strokes wins."
    min_players = 1
    max_players = 6
    badges = {**Game.badges, "ace": ("🎯", "Hole in one", "Sink a putt in a single stroke")}
    settings_schema = {
        "holes": ("Holes", [(6, "6"), (3, "3 (quick)"), (9, "9")], 6),
        "course": ("Course", [("classic", "Classic"), ("mixed", "🎲 Surprise each hole"), ("water", "🌊 Water hazards"),
                              ("obstacles", "🌀 Obstacle alley"), ("hills", "⛰️ Hills and bowls"),
                              ("open_meadow", "🌿 Open Meadow (Easy)"), ("dogleg_links", "↪️ Dogleg Links (Medium)"),
                              ("gauntlet_peaks", "⛰️ Gauntlet Peaks (Hard)"),
                              ("practice", "Practice hole"), ("daily", "Daily course")], "classic"),
        "drill": ("Practice drill", [("full", "Full hole"), *((key, drill[0]) for key, drill in PRACTICE_DRILLS.items())], "full"),
        "preview": ("Shot preview", [(0, "Off"), (1, "Available to every player")], 0),
        "strokes": ("Stroke limit", [(8, "8"), (6, "6"), (10, "10"), (0, f"∞ No limit (at {SAFETY_CAP} strokes you pick up: {SAFETY_CAP + 1})")], 8),
        "scoring": ("Scoring", [("stroke", "Stroke play (fewest total strokes)"), ("match", "Match play (win holes)"),
                                ("bestball", "🤝 Best ball: one team, the best score on each hole counts")], "stroke"),
        "sudden_death": ("Sudden-death tiebreaker", [(0, "Off (ties share the win)"), (1, "On: play extra hole(s) if tied")], 0),
        "timeout_mode": ("Turn timer expiry", [("autoputt", "Conservative auto-putt"), ("penalty", "+1 penalty stroke (ball stays)"), ("pass", "Pass turn (no stroke)")], "autoputt"),
        "contact": ("🎱 Ball contact", [(0, "Off"), (1, "On: balls in play block and bounce your putt")], 0),
        "longshot": ("🚀 Long shot", [(1, "On: holing out from 3.5+ tiles takes a stroke off"), (0, "Off")], 1),
        "gadgets": ("🎢 Gadgets", [(0, "Off"), (1, "On: conveyors, bridges, springboards, pulsing bumpers and plank shortcuts")], 0),
        "bankshot": ("🎱 Bank-shot bonus", [(0, "Off"), (1, "On: holing out off a rail first takes a stroke off")], 0),
        "ctp": ("📍 Closest to the pin", [(0, "Off"), (1, "On: a side contest for the first putt on each par 3")], 0),
        "mulligan": ("↩️ Mulligan", [(0, "Off"), (1, "On: once a course, take back a stroke")], 0),
        "clock": ("⏱ Shot clock", [(0, "Off"), (15, "15 s a putt"), (30, "30 s a putt")], 0),
        "warmup": ("🏌️ Warm-up stroke", [(0, "Off"), (1, "On: one practice putt from the tee on each hole")], 0),
    }
    low_wins = True  # strokes: the standings card ranks fewest first
    record_defaults = {"gadgets": 0, "bankshot": 0, "ctp": 0, "mulligan": 0, "clock": 0, "warmup": 0}   # #2169
    PRACTICE_RULES = {"holes": 1, "preview": 1, "scoring": "stroke", "sudden_death": 0, "timeout_mode": "autoputt"}
    DAILY_RULES = {"holes": DAILY_HOLES, "strokes": 8, "scoring": "stroke", "sudden_death": 0, "timeout_mode": "autoputt", "contact": 0, "longshot": 0}

    # -- setup

    def check_players(self, seated):
        super().check_players(seated)
        if self.s.get("course") == "daily" and len(seated) != 1:
            raise GameError("Daily Putt Party is a solo round.")
        if self.s.get("course") == "practice" and self.s.get("drill") in PRACTICE_DRILLS and len(seated) != 1:
            raise GameError("Practice drills are for one player. Choose Full hole for a group.")
        if self.s.get("scoring") == "match" and self.s.get("course") not in ("daily", "practice") and len(seated) < 2:
            raise GameError("Match play needs at least 2 players.")

    def start(self, seated, rng):
        self.rng = rng
        self.course_code = ""
        code = self.s.get("course_code")
        self.daily = None
        if self.s.get("course") == "daily":
            date, code = daily_course(getattr(self.room, "started_at", None) or time.time())
            self.s = {**self.s, **self.DAILY_RULES}
            self.daily = {"date": date, "assisted": bool(self.s.get("preview"))}
        if self.s.get("course") != "practice":
            style, holes, seed = (parse_course_code(code) if code else
                                  (self.s.get("course", "classic"), self.s["holes"], rng.getrandbits(32)))
            # Tests and restored/custom rooms may use counts outside the lobby's options.
            if style in (*STYLES, *CURATED_COURSES, "mixed") and holes in (3, 6, 9):
                self.course_code = f"P1-{style}-{holes}-{seed:08x}"
            self.course_style = style
            self.rng = random.Random(seed)
        self.practice = self.s.get("course") == "practice"
        self.drill_mode = None
        if self.practice:
            self.s = {**self.s, **self.PRACTICE_RULES}
            if self.s.get("drill") in PRACTICE_DRILLS:
                self.drill_mode = self.s["drill"]
                self.drill_attempt = 1
                self.drill_results = []
        self.previews = {}
        self.seats = [p.id for p in seated]
        self.low_wins = self.s.get("scoring", "stroke") != "match"
        self.match_points = [0] * len(seated)
        self.hole_winners = []
        self.sudden_death_active = False
        self.sd_contenders = None
        self.score_history = [[] for _ in seated]
        self.withdrawn = {}
        self.cards = [[] for _ in seated]   # strokes per finished hole
        self.made_putts = [{} for _ in seated]  # hole number to hole-out distance in tiles
        self.hole_no = 0
        self.pars = []
        mode_note = " Match play (most holes won)." if self.s.get("scoring") == "match" else " Fewest strokes wins."
        self.room.add_log(f"⛳ Putt Party: {self.s['holes']} holes.{mode_note}", "big")
        self.new_hole()

    def pl(self, i):
        return self.room.players.get(self.seats[i])

    def new_hole(self):
        self.between = False
        self.mark_round()
        self.hole_no += 1
        style = getattr(self, "course_style", self.s.get("course", "classic"))
        self.hole = (practice_hole() if getattr(self, "practice", False)
                     else curated_hole(style, self.hole_no - 1) if style in CURATED_COURSES
                     else generated_hole(self.rng, style))
        if self.s.get("gadgets") and not getattr(self, "practice", False):
            # its own random stream, seeded from the hole: the course code still makes the same holes
            self.hole = add_gadgets(self.hole, random.Random(str(self.hole["path"]) + str(self.hole_no)))
        self.warm = {}           # 🏌️ this hole's warm-up putts: seat -> frames
        self.last_putt = {}      # ↩️ seat -> (start, water) of the last stroke
        drill = PRACTICE_DRILLS.get(getattr(self, "drill_mode", None))
        if drill:
            self.hole["tee"] = drill[2]
        self.previews = {}
        self.pars = getattr(self, "pars", [3] * (self.hole_no - 1)) + [self.hole.get("par", 3)]
        self.course = None
        n = len(self.seats)
        self.balls = [list(self.hole["tee"]) for _ in range(n)]
        self.strokes = [0] * n
        self.played_strokes = [0] * n
        self.water_penalties = [0] * n
        self.late_penalties = [0] * n       # strokes added by the turn clock, kept apart from the water ones
        self.holed = [False] * n
        self.picked = [False] * n   # picked up (no stroke limit only)
        self.pickup_notice = None
        self.shot = None  # {"by", "frames", "result", "id"}
        self.shot_id = getattr(self, "shot_id", 0)
        self.room.add_log(f"⛳ Hole {self.hole_no}/{self.s['holes']}.")
        self.next_turn(-1)
        if drill:
            self.room.deadline = None

    def get_course(self):
        if self.course is None or self.course.h is not self.hole:
            self.course = Course(self.hole)
        return self.course

    def __getstate__(self):  # the Course cache isn't saved with the room
        d = dict(self.__dict__)
        d["course"] = None
        return d

    @property
    def cap(self):
        """Stroke limit for attempts, or None with no limit (older rooms: 8)."""
        return self.s.get("strokes", STROKE_CAP) or None

    def done(self, i):
        p = self.pl(i)
        picked = getattr(self, "picked", None)
        return (self.holed[i] or self.strokes[i] >= (self.cap or SAFETY_CAP) or bool(picked and picked[i])
                or p is None or p.eliminated)

    def hole_score(self, i):
        """Score an unfinished capped hole at least one over par."""
        if self.holed[i]:
            return self.strokes[i]
        if self.cap:
            return max(self.cap, self.hole.get("par", 3) + 1)
        return min(self.strokes[i], SAFETY_CAP) + 1

    def score_detail(self, i):
        status = "playing"
        if self.holed[i]:
            status = "holed"
        elif getattr(self, "picked", None) and self.picked[i]:
            status = "picked up"
        elif self.strokes[i] >= (self.cap or SAFETY_CAP):
            status = "capped" if self.cap else "automatic pickup"
        elif self.done(i):
            status = "left the hole"
        played = getattr(self, "played_strokes", [None] * len(self.seats))[i]
        water = getattr(self, "water_penalties", [None] * len(self.seats))[i]
        late = getattr(self, "late_penalties", [0] * len(self.seats))[i]
        discount = int(self.hole_no in getattr(self, "long_shots", [{}] * len(self.seats))[i])
        score = self.strokes[i] if status == "playing" else self.hole_score(i)
        return {"status": status, "played": played, "water": water, "late": late, "discount": discount, "score": score,
                "adjustment": score - played - water - late + discount if played is not None else None}

    def next_turn(self, after):
        n = len(self.seats)
        for k in range(1, n + 1):
            i = (after + k) % n
            if not self.done(i):
                self.room.begin_turn(self.seats[i])
                clock = self.s.get("clock", 0)
                if clock in (15, 30) and not self.room.settings.get("timer"):
                    self.room.deadline = time.time() + clock    # ⏱ the shot clock
                if getattr(self, "daily", None):
                    self.room.deadline = None
                return
        self.end_hole()

    def end_hole(self):
        r = self.room
        if not hasattr(self, "score_history"):
            self.score_history = [[None] * len(card) for card in self.cards]
        for i in range(len(self.seats)):
            self.score_history[i].append(self.score_detail(i))
            self.cards[i].append(self.hole_score(i))
        names = [self.pl(i).name if self.pl(i) else "?" for i in range(len(self.seats))]
        r.add_log(f"🏁 Hole {self.hole_no}: " + " · ".join(f"{names[i]} {self.cards[i][-1]}" for i in range(len(self.seats))), "big")
        if self.s.get("scoring") == "match" and not getattr(self, "sudden_death_active", False):
            active = [i for i in range(len(self.seats)) if self.pl(i) and not self.pl(i).eliminated]
            if active:
                best_hole = min(self.cards[i][-1] for i in active)
                winners = [i for i in active if self.cards[i][-1] == best_hole]
                if len(winners) == 1:
                    self.match_points[winners[0]] += 1
                    self.hole_winners.append(winners[0])
                    r.add_log(f"🏅 {names[winners[0]]} wins Hole {self.hole_no} ({best_hole} strokes).")
                else:
                    self.hole_winners.append(None)
                    r.add_log(f"🤝 Hole {self.hole_no} halved on {best_hole} strokes.")
        # Let the last putt roll in on everyone's screen, then show the hole's scores, before moving on:
        # the next hole used to replace this one in the same update, so the final putt was never seen.
        self.between = True
        r.turn = None
        r.deadline = time.time() + self.roll_time() + HOLE_PAUSE

    def roll_time(self):
        """How long the last putt takes to play back in the browsers (frames at 30 a second)."""
        return len(self.shot["frames"]) / 30 if self.shot else 0.0

    def after_hole(self):
        r = self.room
        self.between = False
        totals = [sum(c) for c in self.cards]
        names = [self.pl(i).name if self.pl(i) else "?" for i in range(len(self.seats))]
        if getattr(self, "sudden_death_active", False):
            contenders = [i for i in (getattr(self, "sd_contenders", None) or range(len(self.seats))) if self.pl(i) and not self.pl(i).eliminated]
            if contenders:
                low_sd = min(self.cards[i][-1] for i in contenders)
                best_sd = [i for i in contenders if self.cards[i][-1] == low_sd]
                if len(best_sd) == 1:
                    w = best_sd[0]
                    if self.s.get("scoring") == "match":
                        self.match_points[w] += 1
                    return r.finish(self.pl(w), f"⚡ {names[w]} wins the sudden-death playoff on Hole {self.hole_no}!")
                if self.hole_no >= self.s["holes"] + 3:
                    return r.finish(None, f"🤝 Still tied after 3 sudden-death holes between {' & '.join(names[i] for i in best_sd)}.", draw=True)
                self.sd_contenders = best_sd
                r.add_log("⚡ Still tied — playing another sudden-death hole!", "big")
                return self.new_hole()
        if self.hole_no >= self.s["holes"]:
            if len(self.seats) == 1:
                par = sum(getattr(self, "pars", [])) or 3 * self.s["holes"]  # each hole's par: 3, or 4 for a tricky one
                won = totals[0] <= par
                return r.finish(self.pl(0) if won else None,
                                f"{'🏆' if won else '⛳'} {names[0]} finishes on {totals[0]} (par {par}){'!' if won else '.'}")
            if self.s.get("scoring") == "bestball":
                bb = self.best_ball()
                ids = [self.seats[i] for i in range(len(self.seats)) if self.pl(i) and not self.pl(i).eliminated]
                diff = bb["total"] - bb["par"]
                txt = f"🤝 Best ball: {bb['total']} ({'+' if diff > 0 else ''}{diff if diff else 'level'} against par {bb['par']})"
                if diff <= 0:
                    return r.finish(None, txt + " — the team wins!", team_winner_ids=ids)
                return r.finish(None, txt + ". Beat par next time!", draw=True)
            if self.s.get("scoring") == "match":
                active = [i for i in range(len(self.seats)) if self.pl(i) and not self.pl(i).eliminated]
                pts = getattr(self, "match_points", [0] * len(self.seats))
                high = max(pts[i] for i in active)
                best = [i for i in active if pts[i] == high]
                if len(best) == 1:
                    return r.finish(self.pl(best[0]), f"🏆 {names[best[0]]} wins Match Play with {high} hole{'s' if high != 1 else ''} won!")
                if self.s.get("sudden_death"):
                    self.sudden_death_active = True
                    self.sd_contenders = best
                    r.add_log(f"⚡ Match tied on {high} hole{'s' if high != 1 else ''} won — sudden-death playoff!", "big")
                    return self.new_hole()
                return r.finish(None, f"🤝 Match Play ends level on {high} hole{'s' if high != 1 else ''} won between {' & '.join(names[i] for i in best)}.", draw=True)
            low = min(totals[i] for i in range(len(self.seats)) if self.pl(i) and not self.pl(i).eliminated)
            best = [i for i, t in enumerate(totals) if t == low and self.pl(i) and not self.pl(i).eliminated]
            if len(best) == 1:
                return r.finish(self.pl(best[0]), f"🏆 {names[best[0]]} wins Putt Party with {low} strokes!")
            if self.s.get("sudden_death"):
                self.sudden_death_active = True
                self.sd_contenders = best
                r.add_log(f"⚡ Tied on {low} strokes — sudden-death playoff!", "big")
                return self.new_hole()
            return r.finish(None, f"🤝 A tie on {low} strokes between {' & '.join(names[i] for i in best)}.", draw=True)
        self.new_hole()

    # -- actions

    def seat(self, p):
        return self.seats.index(p.id) if p.id in self.seats else None

    def act(self, p, a):
        if getattr(self, "drill_mode", None):
            self.require_turn(p)
            if a.get("type") == "retry_drill":
                return self.retry_drill()
            if a.get("type") == "pickup":
                raise GameError("Use Try again to reset the drill.")
            if self.shot:
                raise GameError("Choose Try again before taking another shot.")
        if a.get("type") == "pickup":
            return self.pickup(p)
        if a.get("type") == "skin":
            if a.get("skin") not in SKINS:
                raise GameError("Unknown ball.")
            i = self.seat(p)
            if i is None:
                raise GameError("You're watching.")
            self.skins = getattr(self, "skins", ["plain"] * len(self.seats))
            self.skins[i] = a["skin"]
            return
        if a.get("type") == "mulligan":
            return self.mulligan(p)
        if a.get("type") not in ("putt", "preview", "warmup"):
            raise GameError("Unknown action.")
        self.require_turn(p)
        ang, pw = a.get("angle"), a.get("power")
        if not all(isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v) for v in (ang, pw)):
            raise GameError("Bad shot.")
        power = max(0.0, min(1.0, float(pw)))
        i = self.seat(p)
        if a["type"] == "preview":
            if not self.s.get("preview"):
                raise GameError("Shot preview is off.")
            self.preview(i, float(ang), power)
        elif a["type"] == "warmup":
            self.warmup(i, float(ang), power)
        else:
            self.putt(i, float(ang), power)

    def warmup(self, i, angle, power):
        """🏌️ #2169.2: one practice putt from the tee before your first real stroke on a hole (it doesn't count)."""
        if not self.s.get("warmup"):
            raise GameError("Warm-up strokes are off.")
        warm = getattr(self, "warm", {})
        if self.strokes[i] or i in warm:
            raise GameError("One warm-up putt, from the tee, before your first stroke.")
        _, result, frames = simulate(self.get_course(), tuple(self.hole["tee"]), angle, power, t0=time.time())
        warm[i] = {"frames": frames, "result": result}
        self.warm = warm
        self.room.add_log(f"🏌️ {self.name_of_seat(i)} takes a warm-up putt{' (it would have dropped!)' if result == 'cup' else ''}.", "info")

    def mulligan(self, p):
        """↩️ #2169.18: once a course, take back your last stroke on this hole (the ball goes back where it was)."""
        if not self.s.get("mulligan"):
            raise GameError("Mulligans are off.")
        self.require_turn(p)
        i = self.seat(p)
        used = getattr(self, "mulligans", set())
        if i in used:
            raise GameError("You've used your mulligan on this course.")
        last = getattr(self, "last_putt", {}).get(i)
        if not last or self.holed[i]:
            raise GameError("No stroke to take back on this hole.")
        start, water = last
        self.balls[i] = list(start)
        self.strokes[i] = max(0, self.strokes[i] - 1 - water)
        self.played_strokes[i] = max(0, self.played_strokes[i] - 1)
        self.water_penalties[i] = max(0, self.water_penalties[i] - water)
        used.add(i)
        self.mulligans = used
        self.last_putt.pop(i, None)
        self.room.add_log(f"↩️ {self.name_of_seat(i)} takes a mulligan.", "power")

    def preview(self, i, angle, power):
        now = time.time()
        previews = getattr(self, "previews", {})
        if i in previews and now - previews[i]["at"] < 0.25:
            raise GameError("Wait a moment before previewing another shot.")
        start = self.balls[i]
        others = self.blockers(i, start) if self.s.get("contact") else ()
        hits = []
        end, result, _ = simulate(self.get_course(), start, angle, power, record=False, hits=hits,
                                  t0=now, others=others, min_hit_speed=0.0)
        first = next((h for h in hits if h[3] in (*BANK_KINDS, "ball", "land")), None)
        previews[i] = {"at": now, "angle": angle, "power": power,
                       "point": first[1:3] if first else end, "kind": first[3] if first else result}
        self.previews = previews

    def retry_drill(self):
        if not self.shot:
            return
        self.drill_attempt += 1
        self.balls[0] = list(self.hole["tee"])
        self.strokes[0] = self.played_strokes[0] = self.water_penalties[0] = 0
        self.holed[0] = False
        self.previews.clear()
        self.shot = None
        self.recent = []

    def finish_drill_shot(self, i, power, start, end, result, frames, hits, t0):
        tx, ty, radius = PRACTICE_DRILLS[self.drill_mode][3]
        distance = math.hypot(end[0] - tx, end[1] - ty)
        banked = any(hit[3] == "wall" for hit in hits)
        success = result != "water" and distance <= radius
        if self.drill_mode == "soft":
            success = result == "cup" and not banked
        elif self.drill_mode == "bank":
            success = success and banked
        self.drill_results = (self.drill_results + [
            {"distance": round(distance, 2), "power": round(power * 100), "success": success, "result": result},
        ])[-2:]
        if result != "water":
            self.balls[i] = list(end)
        self.holed[i] = result == "cup"
        self.strokes[i] = self.played_strokes[i] = 1
        self.water_penalties[i] = int(result == "water")
        outcome = ["Goal reached" if success else "Water" if result == "water" else "Goal missed"]
        self.save_shot(i, start, result, frames, hits, t0, outcome)

    def drill_view(self):
        drill = PRACTICE_DRILLS.get(getattr(self, "drill_mode", None))
        if drill:
            return {"name": drill[0], "goal": drill[1], "target": drill[3], "attempt": self.drill_attempt,
                    "done": bool(self.shot), "results": self.drill_results}

    def name_of_seat(self, k):
        p = self.pl(k)
        return p.name if p else "a rival"

    def pickup(self, p):
        """With no stroke limit, a player who has had enough picks up: strokes so far +1."""
        self.require_turn(p)
        if self.cap:
            raise GameError(f"Every hole ends after you reach the {self.cap}-stroke limit.")
        i = self.seat(p)
        if not self.strokes[i]:
            raise GameError("Have a go first!")
        if not hasattr(self, "picked"):
            self.picked = [False] * len(self.seats)
        getattr(self, "previews", {}).clear()
        self.picked[i] = True
        self.pickup_notice = {"by": i, "score": self.hole_score(i)}
        self.room.add_log(f"⛳ {p.name} picks up ({self.strokes[i] + 1}).", "question")
        self.next_turn(i)

    def blockers(self, i, start):
        """(#388) The balls that block player i's putt with Ball contact on: in play (putted at least once, so never
        one still on the tee) and still playing the hole: not holed, picked up, capped or gone."""
        return [tuple(b) for j, b in enumerate(self.balls)
                if j != i and self.strokes[j] and not self.done(j) and math.hypot(b[0] - start[0], b[1] - start[1]) > 2.2 * BALL]

    def putt(self, i, angle, power):
        start = tuple(self.balls[i])
        hits, t0 = [], time.time()
        others = ()
        if self.s.get("contact"):
            others = self.blockers(i, start)
        end, result, frames = simulate(self.get_course(), start, angle, power, hits=hits, t0=t0, others=others)
        getattr(self, "previews", {}).clear()
        self.pickup_notice = None
        if getattr(self, "drill_mode", None):
            return self.finish_drill_shot(i, power, start, end, result, frames, hits, t0)
        if hasattr(self, "played_strokes"):
            self.played_strokes[i] += 1
            self.water_penalties[i] += int(result == "water")
        self.strokes[i] += 1
        self.last_putt = getattr(self, "last_putt", {})
        self.last_putt[i] = (start, int(result == "water"))
        # 📍 #2169.10 closest to the pin: the first putt on a par 3
        if self.s.get("ctp") and self.strokes[i] == 1 and self.hole.get("par", 3) == 3 and result != "water":
            cx, cy = self.hole["cup"]
            dist = 0.0 if result == "cup" else math.hypot(end[0] - cx, end[1] - cy)
            self.ctp = getattr(self, "ctp", {})
            best = self.ctp.get(self.hole_no)
            if best is None or dist < best[1]:
                self.ctp[self.hole_no] = [i, round(dist, 2)]
        ls = False
        p = self.pl(i)
        name = p.name if p else "?"
        if result == "water":
            self.strokes[i] += 1
            self.balls[i] = list(start)
            self.room.add_log(f"💧 {name} found the water (+1).", "power")
        elif result == "cup":
            self.holed[i] = True
            self.balls[i] = list(end)
            cx, cy = self.hole["cup"]
            distance = math.hypot(start[0] - cx, start[1] - cy)
            if not hasattr(self, "made_putts"):
                self.made_putts = [{} for _ in self.seats]
            self.made_putts[i][self.hole_no] = round(distance, 1)
            ls = bool(self.s.get("longshot", 1) and self.strokes[i] > 1 and distance >= LONG_PUTT)
            # 🎱 #2169.3 the bank-shot bonus: the first thing the ball touched was a rail
            first = next((h for h in hits if h[3] in BANK_KINDS or h[3] in ("ball", "spring")), None)
            if not ls and self.s.get("bankshot") and first and first[3] == "wall" and self.strokes[i] > 1:
                ls = True
                self.room.add_log(f"🎱 {name}: off the rail and in, a stroke off!", "power")
            if ls:
                self.strokes[i] -= 1
                self.moment(f"🚀 {name}: long shot, a stroke off!", "gold", "fanfare")
                # (#387) remembered, so screens never call a long shot's credited 1 a hole in one
                if not hasattr(self, "long_shots"):
                    self.long_shots = [{} for _ in self.seats]
                self.long_shots[i][self.hole_no] = True
            s = self.strokes[i]
            ace = s == 1 and not ls  # a long shot that trims a 2 to a 1 is no real hole in one
            if ace:
                self.award(self.seats[i], "ace")
            self.room.add_log(f"⛳ {name} holes out in {s}!" + (" 🎯 Hole in one!" if ace else ""), "power" if s <= 2 else "question")
            par = self.hole.get("par", 3)
            if ls:
                pass  # the long-shot callout is this putt's moment
            elif ace:
                self.moment(f"🎯 {name}: HOLE IN ONE!", "gold", "fanfare")
            elif sum(1 for h in hits if h[3] in BANK_KINDS) >= BANK_HITS:
                self.moment(f"🏀 {name}: bank shot! ({sum(1 for h in hits if h[3] in BANK_KINDS)} bounces)", "good", "good")
            elif s <= par - 2:
                self.moment(f"🦅 {name}: eagle!", "gold", "fanfare")
            elif s == par - 1:
                self.moment(f"🐦 {name}: birdie", "good", "good")
            elif s >= 8:
                self.moment(f"⛄ {name}: a snowman ({s})", "bad", None)
        else:
            self.balls[i] = [end[0], end[1]]
        limit_reached = result != "cup" and self.strokes[i] >= (self.cap or SAFETY_CAP)
        if limit_reached:
            score = self.hole_score(i)
            if self.cap:
                self.room.add_log(f"🙈 {name} reaches the stroke limit and scores {score}.", "question")
            else:
                self.room.add_log(f"🙈 {name} reaches the {SAFETY_CAP}-stroke stop and picks up automatically: {score} for the hole.", "question")
                self.mark_auto_pick(i)
        elif result not in ("water", "cup"):
            self.room.add_log(f"🏌️ {name} putts ({self.strokes[i]}).", "question")
        bump = [h for h in hits if h[3] == "ball"]
        if bump:  # name the ball that was hit
            hx, hy = bump[0][1], bump[0][2]
            j = min(others, key=lambda b: math.hypot(b[0] - hx, b[1] - hy), default=None)
            who = next((self.name_of_seat(k) for k, b in enumerate(self.balls) if k != i and j is not None and tuple(b) == j), None)
            self.moment(f"🎱 {name} clacks into {who}'s ball!" if who else f"🎱 {name} clacks into a ball!", "good", None)
        outcome = []
        if result == "water":
            outcome.append("Water · +1 penalty · ball returned")
        elif ls:
            outcome.append("Long Shot · −1 stroke")
        elif result != "cup" and any(h[3] == "lip" for h in hits):
            outcome.append("Lip-out · too fast for the cup")
        if limit_reached:
            outcome.append(f"{'Stroke cap' if self.cap else 'Automatic pickup'} · scores {self.hole_score(i)}")
        self.save_shot(i, start, result, frames, hits, t0, outcome)
        self.next_turn(i)
        # nobody putts again until this ball has stopped rolling on screen (a bot used to go after about a
        # second, cutting the animation short so the ball jumped to where it stopped)
        r, wait = self.room, self.roll_time()
        if r.turn is not None:
            if self.pl(self.seats.index(r.turn)).bot:
                r.bot_at = max(r.bot_at, time.time() + wait + 0.8)
            if r.deadline:
                r.deadline += wait

    def save_shot(self, i, start, result, frames, hits, t0, outcome):
        self.shot_id += 1
        self.shot = {"by": i, "outcome": outcome, "frames": frames, "result": result, "id": self.shot_id,
                     "from": list(start), "hits": hits[:40], "t0": round(t0, 3), "hole": self.hole_no}
        self.recent = (getattr(self, "recent", []) + [self.shot])[-RECENT_SHOTS:]

    def plan_conservative_shot(self, i):
        """Aim a low-risk, capped-power shot along the fairway that avoids water."""
        course = self.get_course()
        bx, by = self.balls[i]
        path = self.hole["path"]
        targets = [self.hole["cup"]] + [(c[0] + 0.5, c[1] + 0.5) for c in path]
        angles = {math.atan2(ty - by, tx - bx) for tx, ty in targets if (tx, ty) != (bx, by)}
        t0 = time.time()
        others = self.blockers(i, (bx, by)) if self.s.get("contact") else ()
        best, best_score = (0.0, 0.25), float("inf")
        # gentle putts only, unless a ramp is on the way: that takes a firm one to clear the stream behind it
        ramp = any(self.hole.get("kinds", {}).get(f"{c[0]},{c[1]}") == "ramp" for c in path)
        for a in angles:
            for pw in (0.18, 0.35, 0.5, 0.65, 0.85, 1.0) if ramp else (0.18, 0.35, 0.5, 0.65):
                end, result, _ = simulate(course, (bx, by), a, pw, record=False, t0=t0, others=others)
                score = -100 if result == "cup" else 100 if result == "water" else self.path_distance(*end)
                if score < best_score:
                    best, best_score = (a, pw), score
        return best

    def mark_auto_pick(self, i):
        """(#394) This hole ended at the safety stop. (Rounds saved earlier may hold sets here.)"""
        picks = getattr(self, "auto_picked", None) or [{} for _ in self.seats]
        self.auto_picked = [q if isinstance(q, dict) else dict.fromkeys(q, True) for q in picks]
        self.auto_picked[i][self.hole_no] = True

    def on_timeout(self):
        r = self.room
        if getattr(self, "between", False):
            return self.after_hole()
        i = self.seats.index(r.turn)
        name = self.pl(i).name
        mode = self.s.get("timeout_mode", "autoputt")
        if mode == "penalty":
            self.strokes[i] += 1
            if not hasattr(self, "late_penalties"):       # a round saved before they were counted apart
                self.late_penalties = [0] * len(self.seats)
            self.late_penalties[i] += 1
            limit = self.cap or SAFETY_CAP
            if self.strokes[i] >= limit:
                if not self.cap:
                    self.mark_auto_pick(i)
                r.add_log(f"⏰ {name} ran out of time (+1 penalty · capped at {self.hole_score(i)}).", "power")
            else:
                r.add_log(f"⏰ {name} ran out of time (+1 penalty stroke).", "power")
            self.next_turn(i)
            return
        if mode == "pass":
            r.add_log(f"⏰ {name} ran out of time (turn passed).", "power")
            self.next_turn(i)
            return
        r.add_log(f"⏰ {name} ran out of time (conservative auto-putt).", "power")
        self.putt(i, *self.plan_conservative_shot(i))

    def on_leave(self, p):
        r = self.room
        p.eliminated = True
        if not hasattr(self, "withdrawn"):
            self.withdrawn = {}
        self.withdrawn[p.id] = p.name
        r.add_log(f"{p.name} left the course.")
        left = r.contenders()
        if len(self.seats) > 1 and len(left) == 1 and r.phase == "playing":
            return r.finish(left[0], f"🏳️ Everyone else left — {left[0].name} wins!")
        if not left:
            return r.finish(None, "Everyone left.")
        if r.turn == p.id:
            self.next_turn(self.seats.index(p.id))

    # -- view

    def running_total(self, i):
        total = sum(self.cards[i])
        if len(self.cards[i]) < self.hole_no:
            total += self.hole_score(i) if self.done(i) else self.strokes[i]
        return total

    def meta(self, p):
        i = self.seat(p)
        if i is None:
            return ""
        if getattr(self, "drill_mode", None):
            return f"Attempt {self.drill_attempt}"
        if self.s.get("scoring") == "match":
            pts = getattr(self, "match_points", [0] * len(self.seats))[i]
            return f"🏅 {pts} {'hole' if pts == 1 else 'holes'}"
        return f"⛳ {self.running_total(i)}"

    def final_scores(self):
        if self.s.get("scoring") == "match":
            pts = getattr(self, "match_points", [0] * len(self.seats))
            return {pid: pts[i] for i, pid in enumerate(self.seats)}
        return {pid: sum(self.cards[i]) for i, pid in enumerate(self.seats)}

    def best_ball(self):
        """🤝 #2169.6: the team's score on each finished hole is its best player's."""
        holes = len(self.cards[0]) if self.cards else 0
        best = [min(c[k] for c in self.cards if k < len(c)) for k in range(holes)]
        pars = getattr(self, "pars", [])[:holes]
        return {"holes": best, "total": sum(best), "par": sum(pars)}

    def view(self, p):
        h = self.hole
        withdrawn = []
        eligible = set()
        names = getattr(self, "withdrawn", {})
        for i, pid in enumerate(self.seats):
            player = self.pl(i)
            if player and not player.eliminated:
                eligible.add(pid)
                withdrawn.append(None)
            else:
                withdrawn.append(names.get(pid, player.name if player else "Player"))
        return {"putt": {
            "seats": self.seats, "me": self.seat(p), "hole": self.hole_no, "holes": max(self.s["holes"], self.hole_no),
            "cells": h["cells"], "kinds": h["kinds"], "slope": h["slope"], "bumpers": h["bumpers"],
            "tee": h["tee"], "cup": h["cup"], "path": h["path"], "par": h.get("par", 3), "pars": getattr(self, "pars", []),
            "hills": h.get("hills", []), "posts": h.get("posts", []), "rocks": h.get("rocks", []),
            "banks": h.get("banks", []), "mills": h.get("mills", []), "theme": h.get("theme", "day"), "style": h.get("style", "classic"), "millSpeed": MILL_OMEGA, "now": round(time.time(), 3), "cols": COLS, "rows": ROWS, "ball": BALL, "cupR": CUP, "roundR": ROUND,
            "courseCode": getattr(self, "course_code", ""), "daily": getattr(self, "daily", None),
            "previewOn": bool(self.s.get("preview")), "practice": getattr(self, "practice", False),
            "scoring": self.s.get("scoring", "stroke"),
            "suddenDeath": bool(self.s.get("sudden_death")),
            "suddenDeathActive": bool(getattr(self, "sudden_death_active", False)),
            "timeoutMode": self.s.get("timeout_mode", "autoputt"),
            "matchPoints": getattr(self, "match_points", [0] * len(self.seats)),
            "holeWinners": getattr(self, "hole_winners", []),
            "rules": {
                "course": getattr(self, "course_style", self.s.get("course", "classic")),
                "holes": self.s["holes"],
                "strokes": self.cap,
                "scoring": self.s.get("scoring", "stroke"),
                "suddenDeath": bool(self.s.get("sudden_death")),
                "timeoutMode": self.s.get("timeout_mode", "autoputt"),
                "preview": bool(self.s.get("preview")),
                "contact": bool(self.s.get("contact")),
                "longshot": bool(self.s.get("longshot")),
            },
            "extraRules": {"gadgets": bool(self.s.get("gadgets")), "bankshot": bool(self.s.get("bankshot")), "ctp": bool(self.s.get("ctp")),
                           "mulligan": bool(self.s.get("mulligan")), "clock": self.s.get("clock", 0), "warmup": bool(self.s.get("warmup"))},
            "conveyors": h.get("conveyors", []), "bridges": h.get("bridges", []), "pulsers": h.get("pulsers", []),
            "springs": h.get("springs", []), "planks": h.get("planks", []),
            "gadget": {"bridgePeriod": BRIDGE_PERIOD, "pulseRate": PULSE_RATE, "pulseGrow": PULSE_GROW, "springPeriod": SPRING_PERIOD, "plank": PLANK_HALF},
            "ctp": getattr(self, "ctp", {}), "mulliganUsed": sorted(getattr(self, "mulligans", set())),
            "canMulligan": bool(self.s.get("mulligan")) and self.seat(p) is not None and self.seat(p) in getattr(self, "last_putt", {}) and self.seat(p) not in getattr(self, "mulligans", set()),
            "warm": getattr(self, "warm", {}).get(self.seat(p)) if self.seat(p) is not None else None,
            "warmUsed": sorted(getattr(self, "warm", {})),
            "skins": getattr(self, "skins", ["plain"] * len(self.seats)),
            "bestBall": self.best_ball() if self.s.get("scoring") == "bestball" else None,
            "preview": getattr(self, "previews", {}).get(self.seat(p)), "drill": self.drill_view(),
            "balls": self.balls, "strokes": self.strokes, "holed": self.holed, "cards": self.cards,
            "scoreHistory": getattr(self, "score_history", []),
            "liveScores": [self.score_detail(i) for i in range(len(self.seats))],
            "madePutts": getattr(self, "made_putts", []),
            "longShots": [sorted(d) for d in getattr(self, "long_shots", [])],
            "autoPicked": [sorted(d) for d in getattr(self, "auto_picked", [])],   # (#394) holes ended by the 20-stroke stop   # (#387) holes each player won a stroke back on
            # (#388) balls out of this hole without holing out (picked up, capped, gone): drawn faded, and they never block
            "out": [self.done(j) and not self.holed[j] for j in range(len(self.seats))],
            "totals": [self.running_total(i) for i in range(len(self.seats))],
            "holeScores": [self.hole_score(i) if self.done(i) else None for i in range(len(self.seats))],
            "pickupNotice": getattr(self, "pickup_notice", None),
            "shot": self.shot, "shots": getattr(self, "recent", []), "cap": self.cap, "picked": getattr(self, "picked", None), "between": getattr(self, "between", False),
            "withdrawn": withdrawn,
            "standings": self.standings(eligible=eligible) if getattr(self, "between", False) and len(self.seats) > 1 else None,
        }}

    # -- bots: aim along the fairway, try many putts in the real physics, keep the best

    def path_distance(self, x, y):
        """Distance to the cup along the fairway path (cells), plus the straight bit in the last cell."""
        path = self.hole["path"]
        cell = (math.floor(x), math.floor(y))
        cx, cy = self.hole["cup"]
        if cell in path:
            k = path.index(cell)
            rest = len(path) - 1 - k
            if rest == 0:
                return math.hypot(x - cx, y - cy)
            nx, ny = path[k + 1]
            return rest + math.hypot(x - (nx + 0.5), y - (ny + 0.5)) * 0.6
        # off the main path (a widened cell): measure from the nearest path cell
        k = min(range(len(path)), key=lambda j: abs(path[j][0] + 0.5 - x) + abs(path[j][1] + 0.5 - y))
        return len(path) - k + 0.5

    def plan_shot(self, i, level, allow_wait=False):
        course = self.get_course()
        bx, by = self.balls[i]
        path = self.hole["path"]
        targets = [self.hole["cup"]] + [(c[0] + 0.5, c[1] + 0.5) for c in path]
        angles = {math.atan2(ty - by, tx - bx) for tx, ty in targets if (tx, ty) != (bx, by)}
        tries = {"easy": 25, "normal": 70, "hard": 160}[level]
        t0 = time.time()  # the windmills will be where they are now, give or take
        # (#393) plan on the course as it really is: with Ball contact on, the balls that will block the real putt
        # (on_timeout plans a timed-out turn's putt here too, so it gets them as well)
        others = self.blockers(i, (bx, by)) if self.s.get("contact") else ()
        cands = []
        for a in list(angles):
            for _ in range(max(1, tries // max(1, len(angles)))):
                cands.append((a + random.gauss(0, 0.12), random.uniform(0.05, 1.0)))
        # (#1136) a ramp ahead needs a firm putt to clear its stream: try strong putts straight at it
        kinds = self.hole.get("kinds", {})
        ramps = [(c[0] + 0.5, c[1] + 0.5) for c in path if kinds.get(f"{c[0]},{c[1]}") == "ramp"]
        if ramps and level != "easy" and BOT_RAMP:
            for rx, ry in ramps:
                ra = math.atan2(ry - by, rx - bx)
                for _ in range(tries // 4):
                    cands.append((ra + random.gauss(0, 0.05), random.uniform(0.75, 1.0)))
        while len(cands) < tries:
            cands.append((random.uniform(-math.pi, math.pi), random.uniform(0.05, 1.0)))
        score_of = lambda end, result: -100 if result == "cup" else 50 if result == "water" else self.path_distance(*end)  # noqa: E731
        scored = []
        for a, pw in cands:
            end, result, _ = simulate(course, (bx, by), a, pw, record=False, t0=t0, others=others)
            scored.append((score_of(end, result), a, pw))
        scored.sort(key=lambda q: q[0])
        noise_a, noise_p = {"easy": (0.12, 0.15), "normal": (0.05, 0.07), "hard": (0.012, 0.02)}[level]
        # (#1136) a putt that only just clears a stream (or a lip) finds the water once the hand wobbles: the best few
        # are tried a little weak and a little off line too, and the one that holds up best is chosen
        if level != "easy":
            robust = []
            for sc0, ca, cp in scored[:6]:
                worst = sc0
                for da, dp in ((0, -1.5 * noise_p), (1.5 * noise_a, 0), (-1.5 * noise_a, 0)):
                    end, result, _ = simulate(course, (bx, by), ca + da, max(0.02, cp * (1 + dp)), record=False, t0=t0, others=others)
                    worst = max(worst, score_of(end, result))
                robust.append(((sc0 + worst) / 2, ca, cp))
            scored = sorted(robust, key=lambda q: q[0]) + scored[6:]
        best_score, a, pw = scored[0]
        wait = 0.0
        # (#1136) a windmill in the way: would the best few putts do better a moment later, through an open doorway?
        if allow_wait and level != "easy" and self.hole.get("mills") and best_score > -100:
            for d in (0.6, 1.2, 1.8):
                for sc0, ca, cp in scored[:6]:
                    end, result, _ = simulate(course, (bx, by), ca, cp, record=False, t0=t0 + d, others=others)
                    sc = score_of(end, result)
                    if sc < best_score - 0.3:
                        best_score, a, pw, wait = sc, ca, cp, d
        shot = (a + random.gauss(0, noise_a), max(0.02, min(1.0, pw * (1 + random.gauss(0, noise_p)))))
        return (*shot, wait) if allow_wait else shot

    def bot_ready(self):
        p = self.room.players.get(self.room.turn)
        return bool(p and p.bot) and not getattr(self, "between", False)  # the pause between holes runs on the clock

    def bot_turn(self, p):
        i = self.seat(p)
        # (#1136) a bot waiting for a windmill's doorway to open putts the shot it planned, once the moment comes
        held = getattr(self, "bot_wait", None)
        # (the server calls again only once room.bot_at has come; a caller that doesn't wait still gets the putt)
        if held and held[0] == i and held[1] == tuple(self.balls[i]) and held[5] == self.hole_no:
            self.bot_wait = None
            return self.putt(i, held[3], held[4])
        a, pw, wait = self.plan_shot(i, p.bot, allow_wait=True)
        if wait > 0:
            self.bot_wait = (i, tuple(self.balls[i]), time.time() + wait, a, pw, self.hole_no)
            self.room.bot_at = time.time() + wait
            return
        self.bot_wait = None
        self.putt(i, a, pw)
