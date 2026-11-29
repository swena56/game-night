"""Doodle Dash: the computer draws a picture one stroke at a time and everyone races to type what it
is. Earlier guesses score more; a wrong guess uses an attempt. Strokes are only sent to
browsers as they start, so nobody can peek ahead."""
import random
import re
import time
import math
from bisect import bisect_right

from .base import Game, GameError
from .doodle_art import DRAWINGS, SCENES, TIERS

DRAW_SECS = 18     # time to draw a whole picture
GRACE_SECS = 9     # extra guessing time once it's finished (hints get stronger)
REVEAL_SECS = 4.5  # pause on the answer before the next picture
BOARD_REVEAL_SECS = 8  # board race: long enough to watch the pieces move on the 3D board
MAX_TRIES = 2      # default attempts per picture (also used for older saved games)
CHIME_SECS = 7     # default buzz-in answer window (also used for older saved games)
HINT_AT, LETTER_AT = 0.5, 0.85  # fraction drawn when blanks / the first letter appear
CATEGORY_AT = 0.3  # board race, expert stage: the category shows once this much is drawn
EXTRA_LETTERS = 3  # once the picture is done, up to this many more letters show through the last-chance time (a point less each)
BOARD_GROUPS = (("Animal", "Nature"), ("Food",), ("Place", "Vehicle", "Travel"), ("Thing", "Clothing", "Sport"))
BOARD_NAMES = ("Nature & animals", "Food", "Places & travel", "Everyday things")
BOARD_LIMIT = 60
SCENE_CHANCE = 0.4  # how often a picture that has scenes is drawn in one
BOARD_SPACES = 16  # colored spaces on each level's track; the gate to the next level sits after the last one
# Board race stages, from a level (1 easy … 3 hard; a 2-level race goes 1 then 3, a 1-level one plays 2).
# The leader's stage picks how hard the picture is; your own stage sets how much help you get on it.
STAGES = {
    1: {"name": "Warm-up", "tiers": (1,), "scene": 0.0, "blanks": 0.35, "letter": 0.70, "extra": 3, "min_steps": 1, "dots": True, "note": "dots show where lines meet; blanks early"},
    2: {"name": "Scenes", "tiers": (1, 2), "scene": SCENE_CHANCE, "blanks": 0.5, "letter": 0.85, "extra": 2, "min_steps": 1, "note": "scenes; hints come later"},
    3: {"name": "Expert", "tiers": (2, 3), "scene": 0.6, "blanks": 0.7, "letter": None, "extra": 0, "min_steps": 2, "note": "no letters, mixed-up lines, at least 2 steps"},
}
CLASSIC_HELP = {"blanks": HINT_AT, "letter": LETTER_AT, "extra": EXTRA_LETTERS, "min_steps": 1}


def board_layout(rng):
    """Sixteen spaces, four of each color, shuffled so no two neighbours share a color."""
    spaces = [i % 4 for i in range(BOARD_SPACES)]
    for _ in range(300):
        rng.shuffle(spaces)
        if all(a != b for a, b in zip(spaces, spaces[1:])):
            break
    return list(spaces)


def board_steps(frac, least=1):
    """Spaces moved for a correct guess: 6 when it comes in straight away, down to 1 (or `least`) at the last second."""
    return max(least, min(6, 6 - int(max(0.0, frac) * 6)))


# per bot difficulty: when it tends to recognise the picture (fraction of the drawing), the chance of a wrong
# guess first, and the chance it doesn't try this picture at all
BOT_STYLE = {"easy": (0.85, 0.35, 0.25), "normal": (0.62, 0.25, 0.15), "hard": (0.42, 0.15, 0.08)}


def board_reveal_secs(steps, level_up=False):
    """How long the 3D board stays up after a picture: just the answer when nobody moved, else time for the hops."""
    if not steps:
        return REVEAL_SECS
    return min(BOARD_REVEAL_SECS, REVEAL_SECS + 0.4 * steps + (1.5 if level_up else 0))


def stroke_length(path):
    """Approximate SVG path length to give longer pen strokes proportionally more time."""
    tokens = re.findall(r"[MLCQZ]|-?(?:\d+\.?\d*|\.\d+)", path)
    sizes = {"M": 2, "L": 2, "Q": 4, "C": 6}
    i = 0
    point = start = None
    length = 0.0
    command = None
    while i < len(tokens):
        if tokens[i] in "MLCQZ":
            command = tokens[i]
            i += 1
            if command == "Z":
                length += math.dist(point, start)
                point = start
                continue
        n = sizes[command]
        nums = [float(x) for x in tokens[i:i + n]]
        i += n
        if command == "M":
            point = start = (nums[0], nums[1])
            command = "L"
            continue
        old = point
        target = (nums[-2], nums[-1])
        samples = 1 if command == "L" else 12
        for step in range(1, samples + 1):
            t = step / samples
            u = 1 - t
            if command == "L":
                current = target
            elif command == "Q":
                current = tuple(u*u*old[k] + 2*u*t*nums[k] + t*t*target[k] for k in (0, 1))
            else:
                current = tuple(u**3*old[k] + 3*u*u*t*nums[k] + 3*u*t*t*nums[k+2] + t**3*target[k] for k in (0, 1))
            length += math.dist(point, current)
            point = current
    return length


def stroke_points(path):
    """Sample a single SVG stroke into connected points, including its closing edge."""
    tokens = re.findall(r"[MLCQZ]|-?(?:\d+\.?\d*|\.\d+)", path)
    sizes = {"M": 2, "L": 2, "Q": 4, "C": 6}
    points, i, command, start = [], 0, None, None
    while i < len(tokens):
        if tokens[i] in "MLCQZ":
            command = tokens[i]; i += 1
            if command == "Z":
                points.append(start)
                continue
        count = sizes[command]
        nums = [float(x) for x in tokens[i:i + count]]; i += count
        if command == "M":
            start = (nums[0], nums[1]); points.append(start); command = "L"; continue
        old, target = points[-1], (nums[-2], nums[-1])
        for step in range(1, (1 if command == "L" else 16) + 1):
            t = step / (1 if command == "L" else 16); u = 1 - t
            if command == "L": current = target
            elif command == "Q": current = tuple(u*u*old[k] + 2*u*t*nums[k] + t*t*target[k] for k in (0, 1))
            else: current = tuple(u**3*old[k] + 3*u*u*t*nums[k] + 3*u*t*t*nums[k+2] + t**3*target[k] for k in (0, 1))
            points.append(current)
    return points


def partial_stroke(points, fraction):
    """Return only the portion reached by the virtual pen, without future coordinates."""
    lengths = [math.dist(a, b) for a, b in zip(points, points[1:])]
    remaining = max(0, min(1, fraction)) * sum(lengths)
    visible = [points[0]]
    for (a, b), length in zip(zip(points, points[1:]), lengths):
        if length <= remaining:
            visible.append(b); remaining -= length
        else:
            t = remaining / length if length else 0
            visible.append((a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t))
            break
    return 'M' + ' L'.join(f'{x:.3f} {y:.3f}' for x, y in visible)


def _seg_dist(p, a, b):
    """Distance from point p to the segment a-b."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    t = 0.0 if not (dx or dy) else max(0.0, min(1.0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)))
    return math.dist(p, (a[0] + dx * t, a[1] + dy * t))


def _crossing(a, b, c, d):
    """Where segments a-b and c-d cross, if they do."""
    r, s = (b[0] - a[0], b[1] - a[1]), (d[0] - c[0], d[1] - c[1])
    den = r[0] * s[1] - r[1] * s[0]
    if abs(den) < 1e-9:
        return None
    t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den
    u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den
    return (a[0] + r[0] * t, a[1] + r[1] * t) if 0 <= t <= 1 and 0 <= u <= 1 else None


def junctions(strokes, tol=4.0):
    """The points where lines meet: a line's end touching another line, or two lines crossing. Each is
    [x, y, {the strokes that meet there}], merged when they sit within `tol` of each other."""
    boxes = [(min(x for x, _ in q) - tol, min(y for _, y in q) - tol, max(x for x, _ in q) + tol, max(y for _, y in q) + tol) if q else None for q in strokes]
    near = lambda i, j: boxes[i] and boxes[j] and boxes[i][0] <= boxes[j][2] and boxes[j][0] <= boxes[i][2] and boxes[i][1] <= boxes[j][3] and boxes[j][1] <= boxes[i][3]
    found = []
    for i, q in enumerate(strokes):
        if len(q) < 2:
            continue
        for e in {tuple(q[0]), tuple(q[-1])}:
            for j, r in enumerate(strokes):
                if j != i and len(r) > 1 and near(i, j) and min(_seg_dist(e, a, b) for a, b in zip(r, r[1:])) < tol:
                    found.append([e[0], e[1], {i, j}])
        for j in range(i + 1, len(strokes)):
            r = strokes[j]
            if len(r) < 2 or not near(i, j):
                continue
            for a, b in zip(q, q[1:]):
                for c, d in zip(r, r[1:]):
                    x = _crossing(a, b, c, d)
                    if x:
                        found.append([x[0], x[1], {i, j}])
    merged = []
    for x, y, ids in found:
        for m in merged:
            if math.dist((x, y), (m[0], m[1])) < tol:
                m[2] |= ids
                break
        else:
            merged.append([x, y, set(ids)])
    return merged


def junction_dots(meets, drawn, limit=6):
    """🟢 warm-up help: a few dots where lines still to come meet others (from `junctions`), never the lines
    themselves. Strokes before `drawn` have started; the busiest meeting points come first."""
    todo = [m for m in meets if max(m[2]) >= drawn]
    todo.sort(key=lambda m: -len(m[2]))
    return [[round(x, 1), round(y, 1)] for x, y, _ in todo[:limit]]


def norm(text):
    t = re.sub(r"[^a-z ]", "", text.lower().replace("-", " ")).strip()
    t = re.sub(r"^(an?|the|some) ", "", t)
    return re.sub(r"\s+", "", t)


def is_answer(guess, names):
    """Right if it matches one of the picture's names, or is a near miss that isn't another picture's
    name (so "mouse" never passes for a house, nor "lock" for a clock)."""
    return guess in names or (guess not in ALL_NAMES and any(close(guess, n) for n in names))


def close(a, b):
    """Exact, a plural, or one typo away (for answers of 5+ letters), counting swapped neighbours as one."""
    if a == b or a.rstrip("s") == b.rstrip("s"):
        return True
    if len(b) < 5 or abs(len(a) - len(b)) > 1:
        return False
    if len(a) == len(b):
        diff = [k for k in range(len(a)) if a[k] != b[k]]
        if len(diff) == 2 and diff[1] == diff[0] + 1 and a[diff[0]] == b[diff[1]] and a[diff[1]] == b[diff[0]]:
            return True
    i = j = edits = 0
    while i < len(a) and j < len(b):
        if a[i] == b[j]:
            i += 1; j += 1
            continue
        edits += 1
        if edits > 1:
            return False
        if len(a) > len(b):
            i += 1
        elif len(b) > len(a):
            j += 1
        else:
            i += 1; j += 1
    return edits + (len(a) - i) + (len(b) - j) <= 1


ALL_NAMES = {norm(x) for d in DRAWINGS for x in [d[0], *d[2]]}


class Doodle(Game):
    id = "doodle"
    skip_frame_snap = True  # replay records game events, not each interpolated pen update
    solo_bots = 2
    category = "party"
    howto = [
        "The computer draws a picture, one line at a time.",
        "Type what you think it is — everyone guesses at once.",
        "The sooner you get it, the more points. You get two guesses per picture by default; the host can choose one, two or three.",
        "Letter blanks appear halfway through the drawing, then the first letter.",
        "In Levels mode, drawings get faster through three levels.",
        "In Board race, a right answer moves you 6 spaces if it's quick, down to 1 at the last second.",
        "To collect a color you must be standing on that color's space when you get the drawing. Collect all four on your level, then pass the gate to go up a level. First through the last gate wins (2 levels unless the room picks 1 or 3).",
        "Catch-up help: if you are a level behind and solve while on Start or a color you already have, collect one missing color.",
        "Board levels get harder: the leader's level picks the pictures (simple objects, then scenes, then tricky ones drawn in a mixed-up order), and your own level sets your help — blanks and a letter early on level 1, blanks late and no letters on the expert level. Fall behind and you get more help.",
        "🔔 Chime in first: tap Chime (or just send a guess) to take the picture. The drawing waits while you answer; the host can choose 7, 12 or 20 seconds. Only the first right answer counts.",
        "After the match, browse the picture gallery with every guess and accepted answer.",
    ]
    name = "Doodle Dash"
    icon = "✏️"
    blurb = "A picture draws itself line by line. Shout it — well, type it — before anyone else."
    min_players = 2
    max_players = 6
    badges = {**Game.badges, "quick": ("⚡", "Quick draw", "Name a picture before a quarter of it is drawn")}
    settings_schema = {
        "pictures": ("Pictures", [(6, "6"), (10, "10"), (15, "15")], 10),
        "mode": ("Scoring", [("all", "🙌 Everyone can score"), ("race", "⚡ First correct only"), ("chime", "🔔 Chime in first")], "chime"),
        "attempts": ("Attempts per picture", [(1, "1"), (2, "2"), (3, "3")], MAX_TRIES),
        "answer_time": ("Buzz-in answer time", [(7, "7 seconds"), (12, "12 seconds"), (20, "20 seconds")], CHIME_SECS),
        "drawtime": ("Drawing speed", [(18, "Normal (18 s)"), (12, "⚡ Quick (12 s)"), (25, "🐢 Slow (25 s)")], 18),
        "progression": ("Progression", [("classic", "Classic"), ("levels", "Levels"), ("board", "🎲 Board race")], "board"),
        "board_levels": ("Board levels", [(1, "1 (quick)"), (2, "2"), (3, "3 (long)")], 2),
        "catch_up": ("Board catch-up help", [(True, "On"), (False, "Off")], True),
    }

    def level(self):
        return min(3, ((self.round - 1) * 3 // len(self.queue)) + 1)

    def draw_secs(self):
        """How long each picture takes to draw (the setting; rooms saved before it: 18 s)."""
        base = self.s.get("drawtime", DRAW_SECS)
        base = max(8, base * (1 - 0.15 * (self.level() - 1))) if self.s.get("progression") == "levels" else base
        return max(base, getattr(self, "stroke_minimum_time", 0))

    # -- setup and clock

    def start(self, seated, rng):
        self.rng = rng
        self.skew = 0.0  # the bot simulator fast-forwards this virtual clock
        if self.s.get("progression") == "board":
            pools = [[i for i, d in enumerate(DRAWINGS) if d[1] in cats] for cats in BOARD_GROUPS]
            for pool in pools:
                rng.shuffle(pool)
            self.queue = []  # filled one picture at a time, at the leader's stage (see pick_board_picture)
            self.board_lazy = True
            self.board_layouts = [board_layout(rng) for _ in range(3)]
        else:
            self.queue = rng.sample(range(len(DRAWINGS)), min(self.s["pictures"], len(DRAWINGS)))
        self.round = 0
        self.gallery = []
        self.board_winner = None
        for p in seated:
            p.g.score = 0
            p.g.got = 0
            p.g.board_level = 1
            p.g.board_colors = 0
            p.g.board_pos = 0
            p.g.board_last = 0
        self.room.turn = None
        self.room.bot_at = 0
        n = self.board_levels()
        intro = f"First through the last gate of {n} board level{'s' if n > 1 else ''} wins!" if self.s.get("progression") == "board" else f"{len(self.queue)} pictures. Type your guesses as they draw."
        self.room.add_log(f"✏️ Doodle Dash! {intro}", "big")
        self.new_picture()

    def now(self):
        return (self.room.paused or time.time()) + self.skew

    def draw_now(self):
        """The picture's own clock: it stands still while someone who chimed in is answering."""
        chime = getattr(self, "chime", None)
        return chime["at"] if chime else self.now()

    def max_tries(self):
        return self.s.get("attempts", MAX_TRIES)

    def answer_time(self):
        return self.s.get("answer_time", CHIME_SECS)

    def tries_left(self, p):
        return max(0, self.max_tries() - getattr(self, "tries", {}).get(p.id, 0))

    def board_levels(self):
        """How many levels a board race has (the setting; races saved before it: 3)."""
        return max(1, min(3, int(self.s.get("board_levels", 3))))

    def stage_of(self, level):
        """The stage (1 warm-up, 2 scenes, 3 expert) a board level plays at."""
        n = self.board_levels()
        return 2 if n == 1 else round(1 + (max(1, min(n, level)) - 1) * 2 / (n - 1))

    def picture_stage(self):
        """Board race: the leader's level sets how hard the pictures are."""
        if not getattr(self, "board_lazy", False):
            return None
        return self.stage_of(max((q.g.board_level for q in self.room.contenders() if hasattr(q.g, "board_level")), default=1))

    def help_for(self, p):
        """How much help p gets on a picture: their own level's stage in a board race, the usual hints otherwise."""
        if not getattr(self, "board_lazy", False):
            return CLASSIC_HELP
        level = getattr(p.g, "board_level", None) if p else None
        return STAGES[self.stage_of(level) if level else (self.picture_stage() or 2)]

    def pick_board_picture(self):
        """The next board-race picture: categories in turn, the stage's tiers first, never one already drawn."""
        group = BOARD_GROUPS[(self.round - 1) % 4]
        tiers = STAGES[self.picture_stage()]["tiers"]
        used = set(self.queue)
        rng = getattr(self, "rng", random)
        for ok in (lambda i: DRAWINGS[i][1] in group and TIERS[i] in tiers, lambda i: DRAWINGS[i][1] in group, lambda i: True):
            pool = [i for i in range(len(DRAWINGS)) if i not in used and ok(i)]
            if pool:
                return rng.choice(pool)
        return rng.randrange(len(DRAWINGS))

    def picture_limit(self):
        return BOARD_LIMIT if getattr(self, "board_lazy", False) else len(self.queue)

    def board_layout(self, level):
        layouts = getattr(self, "board_layouts", None)
        if not layouts:  # board races saved before the colored tracks
            layouts = self.board_layouts = [[i % 4 for i in range(BOARD_SPACES)] for _ in range(3)]
        return layouts[level - 1]

    def on_restore(self, shift):
        self.skew -= shift  # the picture resumes where it was when the server stopped

    def late_join(self, p):
        """Start guessing straight away, at 0 points."""
        p.g.score = 0
        p.g.got = 0
        p.g.board_level = 1
        p.g.board_colors = 0
        p.g.board_pos = 0
        p.g.board_last = 0

    def new_picture(self):
        self.mark_round()
        self.round += 1
        if getattr(self, "board_lazy", False):
            self.queue.append(self.pick_board_picture())
        stage = self.picture_stage()
        self.pic_stage = stage
        original = DRAWINGS[self.queue[self.round - 1]]
        # Sometimes the same picture in a scene ("cat in the rain"): same answer, a few prop strokes after it.
        looks = SCENES.get(original[0], [])
        chance = STAGES[stage]["scene"] if stage else SCENE_CHANCE
        scene = getattr(self, "rng", random).choice(looks) if looks and getattr(self, "rng", random).random() < chance else None
        self.scene = scene["phrase"] if scene else None
        paths = scene["strokes"] if scene else original[3]
        # Compound paths contain separate pen strokes; reveal those individually.
        strokes = [part for path in paths for part in re.split(r'(?=M)', path) if part.strip()]
        if stage == 3 and len(strokes) > 2:  # 🧩 expert pictures draw their lines in a mixed-up order, the outline last
            rest = strokes[1:]
            random.Random(f"{self.round} {original[0]}").shuffle(rest)
            strokes = rest + strokes[:1]
        self.pic = (original[0], original[1], [*original[2], *([scene["phrase"]] if scene else [])], strokes)
        self.stroke_points = [stroke_points(path) for path in strokes]
        self.ink_stamp = None
        # Give even small marks a visible drawing interval. Detailed pictures may take longer.
        self.stroke_minimum_time = 0.7 * len(strokes)
        self.stage = "draw"
        self.t0 = self.now() + 1.0  # a beat to read the category
        self.per = self.draw_secs() / len(self.pic[3])
        lengths = [max(0.01, stroke_length(path)) for path in self.pic[3]]
        # Reserve a short beat for small marks; spread the rest by distance travelled.
        minimum = 0.7
        remaining = self.draw_secs() - minimum * len(lengths)
        self.stroke_durations = [minimum + remaining * length / sum(lengths) for length in lengths]
        self.stroke_starts = [0.0]
        for duration in self.stroke_durations[:-1]:
            self.stroke_starts.append(self.stroke_starts[-1] + duration)
        self.end = self.t0 + self.draw_secs() + GRACE_SECS
        self.solvers = []  # [(pid, points)] in order
        self.guesses = []  # attempted answers for the post-game gallery
        self.sent = 0  # strokes browsers have been told about; each new one is a clock event
        self.tries = {}  # wrong guesses (and chimes that ran out) per player on this picture
        self.chime = None  # 🔔 chime-in mode: {"pid", "at", "until"[, "bot_text", "bot_at"]}
        self.room.deadline = self.end - self.skew
        self.plan_bots()
        if self.s.get("progression") == "levels" and (self.round == 1 or ((self.round - 2) * 3 // len(self.queue)) + 1 != self.level()):
            self.room.add_log(f"🏁 Level {self.level()} of 3 — {self.draw_secs():g} seconds to draw!", "big")
        if stage:  # the category stays on the paper: the log would give it away to expert players early
            self.room.add_log(f"🖍️ Picture {self.round} · {STAGES[stage]['name']}.")
        else:
            self.room.add_log(f"🖍️ Picture {self.round}/{len(self.queue)} — category: {self.pic[1]}.")

    def plan_bots(self):
        """Each bot 'recognises' the picture at a random point in the drawing (sooner when harder), types
        for a moment, and sometimes blurts out a wrong guess first. Now and then a bot doesn't get it at all and
        sits the picture out (more often when it's easy, or the picture is harder)."""
        self.plans = []
        answer, cat = self.pic[0], self.pic[1]
        decoys = [d[0] for d in DRAWINGS if d[1] == cat and d[0] != answer]
        for p in self.room.contenders():
            if not p.bot:
                continue
            mu, wrong, skip = BOT_STYLE[p.bot]
            harder = (getattr(self, "pic_stage", None) or 1) - 1
            if random.random() < skip + 0.05 * harder:
                continue  # stumped: no guess from this bot this picture
            mu += 0.07 * harder  # harder pictures take bots longer too
            f = random.gauss(mu, 0.17)
            at = self.t0 + max(0.12, f) * self.draw_secs() + random.uniform(1.2, 2.8)
            if random.random() < wrong and decoys:
                self.plans.append((max(self.t0 + 2, at - random.uniform(2, 5)), p.id, random.choice(decoys)))
            if at < self.end - 0.5:
                self.plans.append((at, p.id, answer))
        self.plans.sort()

    def shown(self):
        """How many strokes have started."""
        if hasattr(self, "stroke_starts"):
            return min(len(self.pic[3]), bisect_right(self.stroke_starts, self.draw_now() - self.t0))
        return max(0, min(len(self.pic[3]), int((self.draw_now() - self.t0) // self.per) + 1)) if self.draw_now() >= self.t0 else 0

    def next_event(self):
        if self.stage == "reveal":
            return self.end
        chime = getattr(self, "chime", None)
        if chime:
            return min(chime["until"], chime.get("bot_at", chime["until"]))
        times = [self.end]
        n = getattr(self, "sent", 0)  # rooms saved before this field existed
        if n < len(self.pic[3]):
            times.append(self.t0 + (self.stroke_starts[n] if hasattr(self, "stroke_starts") else n * self.per))
        times += [t for t, _, _ in self.plans[:1]]
        for frac in sorted({HINT_AT, LETTER_AT, *(v for st in STAGES.values() for v in (st["blanks"], st["letter"], CATEGORY_AT) if v)}):
            at = self.t0 + frac * self.draw_secs()
            if at > self.draw_now():
                times.append(at)
        for k in range(1, EXTRA_LETTERS + 1):  # the late letters, spread through the last-chance time
            at = self.t0 + self.draw_secs() + k * GRACE_SECS / (EXTRA_LETTERS + 1)
            if at > self.draw_now():
                times.append(at)
                break
        return min(times)

    # -- clock hooks: the room polls bot_ready/bot_tick; on_timeout fast-forwards (and ends pictures)

    def bot_ready(self):
        return self.room.phase == "playing" and self.now() >= self.next_event()

    def bot_tick(self):
        self.process()

    def frame(self, now):
        """Announce new pen strokes on the frame clock instead of the 250 ms bot ticker."""
        if self.stage != "draw":
            return False
        shown = self.shown()
        elapsed = max(0, self.draw_now() - self.t0)
        stamp = (shown, int(elapsed * 10)) if shown and elapsed < self.draw_secs() else (shown, -1)
        if stamp == getattr(self, "ink_stamp", None):
            return False
        self.ink_stamp = stamp
        self.sent = shown
        return True

    def on_timeout(self):
        gap = self.next_event() - self.now()
        if gap > 0:
            self.skew += gap
        self.process()

    def process(self):
        now = self.now()
        if self.stage == "reveal":
            if now >= self.end:
                if getattr(self, "board_winner", None) or self.round >= self.picture_limit():
                    return self.finish_game()
                self.new_picture()
            return
        chime = getattr(self, "chime", None)
        if chime:
            p = self.room.players.get(chime["pid"])
            if p and chime.get("bot_text") and now >= chime["bot_at"]:
                self.guess(p, chime["bot_text"])
            elif now >= chime["until"]:
                self.release_chime()
                if p:
                    self.room.add_log(f"⌛ {p.name} chimed in but ran out of time.")
                    self.miss(p)
            return
        self.sent = self.shown()
        while self.plans and self.plans[0][0] <= now and self.stage == "draw" and not self.chime:
            _, pid, text = self.plans.pop(0)
            p = self.room.players.get(pid)
            if p and not p.eliminated and pid not in dict(self.solvers) and self.tries_left(p) > 0:
                if self.s["mode"] == "chime":
                    self.ring(p, bot_text=text)
                else:
                    self.guess(p, text)
        if self.stage == "draw" and not self.chime and now >= self.end:
            self.reveal(None)

    # -- guesses

    def act(self, p, a):
        kind = a.get("type")
        if kind not in ("guess", "chime"):
            raise GameError("Unknown action.")
        if p.spectator or p.eliminated or not hasattr(p.g, "score"):
            raise GameError("You're watching this game.")
        text = a.get("text")
        if kind == "guess" and (not isinstance(text, str) or not text.strip() or len(text) > 40):
            raise GameError("Type a guess (up to 40 letters).")
        if self.stage != "draw" or self.draw_now() < self.t0:
            raise GameError("Wait for the next picture.")
        if p.id in dict(self.solvers):
            raise GameError("You already got this one!")
        if self.tries_left(p) <= 0:
            raise GameError("You've used all your guesses on this picture.")
        chimed = self.s["mode"] == "chime"
        chime = getattr(self, "chime", None)
        if kind == "chime" and not chimed:
            raise GameError("Chiming in is for 🔔 Chime in first games.")
        if chime and chime["pid"] != p.id:
            who = self.room.players.get(chime["pid"])
            raise GameError(f"{who.name if who else 'Someone'} chimed in first.")
        if chimed and not chime:
            self.ring(p)
        if kind == "guess":
            self.guess(p, text.strip())

    def ring(self, p, bot_text=None):
        """🔔 p chimes in: the drawing stops and only p may answer, for the configured answer time."""
        now = self.now()
        secs = self.answer_time()
        self.chime = {"pid": p.id, "at": now, "until": now + secs, "secs": secs}
        if bot_text:
            self.chime.update(bot_text=bot_text, bot_at=now + random.uniform(0.8, 1.8))
        self.room.deadline = self.chime["until"] - self.skew
        self.moment(f"🔔 {p.name} chimed in!", "info", "tag")

    def release_chime(self):
        """The drawing picks up exactly where it stopped."""
        chime = getattr(self, "chime", None)
        if not chime:
            return
        self.chime = None
        held = max(0.0, self.now() - chime["at"])
        self.t0 += held
        self.end += held
        self.plans = [(t + held, pid, text) for t, pid, text in self.plans]
        self.room.deadline = self.end - self.skew

    def miss(self, p):
        """A wrong guess (or a chime that ran out) spends one of the player's tries."""
        self.tries = getattr(self, "tries", None) or {}
        self.tries[p.id] = self.tries.get(p.id, 0) + 1
        if self.tries[p.id] >= self.max_tries():
            self.room.add_log(f"🚫 {p.name} is out of guesses for this picture.")
        solved = dict(self.solvers)
        if self.stage == "draw" and all(q.id in solved or self.tries_left(q) <= 0 for q in self.room.contenders()):
            self.reveal(None)

    def board_move(self, p, frac):
        """Getting the drawing collects the color of the space you're standing on, then moves you along this level's
        track; the gate takes you up a level once all four colors are in hand."""
        steps = board_steps(frac, self.help_for(p)["min_steps"])
        p.g.board_up = False
        p.g.board_last = steps
        p.g.board_got = None
        p.g.board_catch_up = False
        here = self.board_layout(p.g.board_level)[p.g.board_pos - 1] if p.g.board_pos else None
        if here is not None and not p.g.board_colors & (1 << here):
            p.g.board_colors |= 1 << here
            p.g.board_got = here
            have = bin(p.g.board_colors).count("1")
            self.room.add_log(f"🎨 {p.name} collects {BOARD_NAMES[here]} ({have}/4)." + (" The gate is open!" if have == 4 else ""), "power")
        elif self.s.get("catch_up", False) and p.g.board_colors != 15:
            leader_level = max((q.g.board_level for q in self.room.contenders() if hasattr(q.g, "board_level")), default=p.g.board_level)
            if p.g.board_level < leader_level:
                color = next(i for i in range(4) if not p.g.board_colors & (1 << i))
                p.g.board_colors |= 1 << color
                p.g.board_got = color
                p.g.board_catch_up = True
                have = p.g.board_colors.bit_count()
                self.room.add_log(f"🎨 {p.name} gets {BOARD_NAMES[color]} as catch-up help ({have}/4)." + (" The gate is open!" if have == 4 else ""), "power")
        target = p.g.board_pos + steps
        if target > BOARD_SPACES:  # past the last space: the gate
            if p.g.board_colors == 15:
                if p.g.board_level >= self.board_levels():
                    self.board_winner = p.id
                    p.g.board_pos = BOARD_SPACES + 1  # through the last gate: on the trophy (the board's finale shows it)
                    self.room.add_log(f"🏆 {p.name} moves {steps} and goes through the last gate!", "big")
                    return
                p.g.board_level += 1
                p.g.board_up = True
                p.g.board_colors = 0
                p.g.board_pos = 0
                self.room.add_log(f"🏁 {p.name} moves {steps} through the gate to level {p.g.board_level}!", "big")
                self.moment(f"🏁 {p.name}: level {p.g.board_level}!", "gold", "win")
                return
            target -= BOARD_SPACES + 1
            missing = ", ".join(BOARD_NAMES[i] for i in range(4) if not p.g.board_colors & (1 << i))
            self.room.add_log(f"🔁 {p.name} reached the gate without {missing} — around again!")
        p.g.board_pos = target
        landed = self.board_layout(p.g.board_level)[target - 1] if target else None
        if landed is None:
            where = "lands on Start"
        elif p.g.board_colors & (1 << landed):
            where = f"lands on {BOARD_NAMES[landed]} (already has it)"
        else:
            where = f"lands on {BOARD_NAMES[landed]} — get the next drawing to collect it"
        self.room.add_log(f"🎲 {p.name} moves {steps} and {where}.")

    def guess(self, p, text):
        answer, _, aliases, _ = self.pic
        g = norm(text)
        accepted = bool(g and is_answer(g, {norm(x) for x in [answer, *aliases]}))
        guesses = getattr(self, "guesses", None)
        if not isinstance(guesses, list):
            self.guesses = guesses = []
        if len(guesses) < 120:
            guesses.append({"pid": p.id, "text": text, "accepted": accepted})
        if getattr(self, "chime", None) and not accepted:
            self.release_chime()  # a right answer keeps the clock stopped at the chime for its move
        if accepted:
            at = self.draw_now()
            frac = min(1.0, max(0.0, (at - self.t0) / self.draw_secs()))
            pts = 3 + round(7 * (1 - frac)) + (2 if self.s["mode"] == "all" and not self.solvers else 0)
            pts = max(1, pts - len(self.extra_letters(self.help_for(p))))  # the late letters make it easier, so it's worth less
            self.solvers.append((p.id, pts))
            if frac < 0.25:
                self.award(p, "quick")
            p.g.score += pts
            p.g.got += 1
            if self.s.get("progression") == "board":
                self.board_move(p, (at - self.t0) / (self.draw_secs() + GRACE_SECS))
            # 🔥 on a roll: the third picture in a row pays one more, and the table hears about it
            p.g.run = getattr(p.g, "run", 0) + 1
            if p.g.run >= 3:
                p.g.score += 1
                self.moment(f"🔥 {p.name}: {p.g.run} in a row! +1", "gold", "tag")
            if self.s["mode"] in ("race", "chime") or getattr(self, "board_winner", None):
                return self.reveal(p)
            self.room.add_log(f"✅ {p.name} got it! +{pts}", "power")
            solved = dict(self.solvers)
            if all(q.id in solved or self.tries_left(q) <= 0 for q in self.room.contenders()):
                self.reveal(p)
        else:
            self.room.add_log(f"❌ {p.name}: “{text[:40]}”")
            self.miss(p)

    def reveal(self, winner):
        if not isinstance(getattr(self, "gallery", None), list):
            self.gallery = []
        if not isinstance(getattr(self, "guesses", None), list):
            self.guesses = []
        answer = self.pic[0]
        got = {pid for pid, _ in self.solvers}
        for q in self.room.contenders():
            if q.id not in got and hasattr(q.g, "run"):
                q.g.run = 0
        self.chime = None
        if self.s["mode"] in ("race", "chime") and winner:
            pts = dict(self.solvers)[winner.id]
            self.room.add_log(f"⚡ {winner.name} got it first — it's a {answer}! +{pts}", "big")
        elif self.solvers:
            self.room.add_log(f"🎨 It was a {answer}! {len(self.solvers)} got it.", "big")
        else:
            self.room.add_log(f"🎨 Nobody got it — it was a {answer}.", "big")
        self.gallery.append({
            "round": self.round, "category": self.pic[1], "answer": answer, "scene": getattr(self, "scene", None),
            "aliases": list(self.pic[2]), "strokes": list(self.pic[3]),
            "solvers": [[pid, pts] for pid, pts in self.solvers],
            "guesses": list(self.guesses),
        })
        self.stage = "reveal"
        if self.s.get("progression") != "board":
            secs = REVEAL_SECS
        elif getattr(self, "board_lazy", False):
            movers = [q for q in self.room.contenders() if q.id in got]
            secs = board_reveal_secs(max((getattr(q.g, "board_last", 0) for q in movers), default=0), any(getattr(q.g, "board_up", False) for q in movers))
        else:
            secs = BOARD_REVEAL_SECS
        if getattr(self, "board_winner", None):
            secs = max(secs, BOARD_REVEAL_SECS + 2)  # time to watch the winner climb onto the trophy before the results
        self.end = self.now() + secs
        self.plans = []
        self.room.deadline = self.end - self.skew

    def finish_game(self):
        r = self.room
        winner = r.players.get(getattr(self, "board_winner", None))
        if winner and winner in r.contenders():
            n = self.board_levels()
            return r.finish(winner, f"🏆 {winner.name} went through the last gate{f' of {n} levels' if n > 1 else ''}!")
        if self.s.get("progression") == "board":
            key = lambda q: (q.g.board_level, q.g.board_colors.bit_count(), q.g.board_pos, q.g.score)
            ranked = sorted(r.contenders(), key=key, reverse=True)
            if len(ranked) > 1 and key(ranked[0]) == key(ranked[1]):
                return r.finish(None, "🤝 Board race ends in a tie!")
            return r.finish(ranked[0], f"🏆 {ranked[0].name} leads the board after {self.round} pictures!")
        ranked = sorted(r.contenders(), key=lambda q: -q.g.score)
        text = " · ".join(f"{q.name} {q.g.score}" for q in ranked)
        if len(ranked) > 1 and ranked[0].g.score == ranked[1].g.score:
            return r.finish(None, f"🤝 It's a tie! {text}")
        r.finish(ranked[0], f"🏆 {ranked[0].name} wins Doodle Dash! {text}")

    def final_scores(self):
        return {q.id: q.g.score for q in self.room.contenders() if hasattr(q.g, "score")}

    # -- view

    def meta(self, p):
        return f"{p.g.score} pts" if hasattr(p.g, "score") else ""

    def extra_letters(self, help=CLASSIC_HELP):
        """Letters shown after the picture is finished: one more every quarter of the last-chance time, at
        spots fixed for the picture, never the whole word (and no more than the player's help allows)."""
        if self.stage != "draw":
            return []
        late = self.draw_now() - (self.t0 + self.draw_secs())
        if late <= 0:
            return []
        answer = self.pic[0].upper()
        spots = [i for i, ch in enumerate(answer) if ch != " " and i > 0]
        random.Random(f"{self.round} {answer}").shuffle(spots)
        n = min(int(late // (GRACE_SECS / (EXTRA_LETTERS + 1))), help["extra"], max(0, len(spots) - 2))
        return spots[:n]

    def hint(self, frac, help=CLASSIC_HELP):
        answer = self.pic[0].upper()
        if self.stage == "reveal":
            return answer
        if frac < help["blanks"]:
            return ""
        extra = set(self.extra_letters(help))
        letter = help["letter"] is not None and frac >= help["letter"]
        return "".join(ch if (ch == " " or (i == 0 and letter) or i in extra) else "_" for i, ch in enumerate(answer))

    def view(self, p):
        now = self.draw_now()
        n = len(self.pic[3]) if self.stage == "reveal" else self.shown()
        frac = (now - self.t0) / self.draw_secs()
        solved = dict(self.solvers)
        starts = getattr(self, "stroke_starts", None)
        durations = getattr(self, "stroke_durations", None)
        stroke_start = (starts[n - 1] if starts and n <= len(starts) else (n - 1) * self.per) if n else 0
        stroke_per = durations[n - 1] if n and durations and n <= len(durations) else self.per
        visible_strokes = list(self.pic[3][:n])
        if self.stage == "draw" and n:
            paths = getattr(self, "stroke_points", None)
            points = paths[n - 1] if paths and n <= len(paths) else stroke_points(self.pic[3][n - 1])
            visible_strokes[-1] = partial_stroke(points, (now - self.t0 - stroke_start) / stroke_per)
        # Each marker sits on the most recent picture that player solved.
        positions = {q.id: 0 for q in self.room.contenders()}
        for entry in getattr(self, "gallery", []):
            for pid, _ in entry.get("solvers", []):
                if pid in positions:
                    positions[pid] = entry["round"]
        if self.stage == "draw":
            for pid in solved:
                if pid in positions:
                    positions[pid] = self.round
        help = self.help_for(p)
        stage = self.picture_stage()
        hide_cat = stage and help is STAGES[3] and self.stage == "draw" and frac < CATEGORY_AT and p.id not in solved
        out = {
            "stage": self.stage, "round": self.round, "rounds": len(self.queue), "category": None if hide_cat else self.pic[1],
            "level": self.level() if self.s.get("progression") == "levels" else None,
            "board": positions if self.s.get("progression") == "levels" else None,
            "strokes": visible_strokes, "partial_ink": self.stage == "draw", "age": max(0.0, now - (self.t0 + stroke_start)) if n else 0,
            "per": stroke_per, "hint": self.hint(frac, help),
            "answer": self.pic[0] if self.stage == "reveal" or p.id in solved else None,
            "scene": getattr(self, "scene", None) if self.stage == "reveal" else None,
            "solvers": [[pid, pts] for pid, pts in self.solvers], "mode": self.s["mode"],
            "standings": self.standings() if self.stage == "reveal" else None,
            "left": max(0.0, self.end - now),
            "tries_left": self.tries_left(p) if hasattr(p.g, "score") else 0, "max_tries": self.max_tries(), "answer_time": self.answer_time(),
            "chime": {"pid": self.chime["pid"], "left": max(0.0, self.chime["until"] - self.now()), "secs": self.chime.get("secs", self.chime["until"] - self.chime["at"])} if getattr(self, "chime", None) else None,
            "ready_in": max(0.0, self.t0 - now) if self.stage == "draw" else 0,
            "drawn": min(1.0, max(0.0, frac)) if self.stage == "draw" else 1.0, "secs": self.draw_secs(), "grace": GRACE_SECS,
        }
        if self.s.get("progression") == "board":
            out["board_race"] = {
                "color": (self.round - 1) % 4,
                "groups": BOARD_NAMES,
                "spaces": BOARD_SPACES,
                "catch_up": self.s.get("catch_up", False),
                "layouts": [self.board_layout(level) for level in range(1, self.board_levels() + 1)],
                # 🎲 the clock is the die: answering now moves you board_steps() of the time left over this window
                "move": {"window": self.draw_secs() + GRACE_SECS, "least": help["min_steps"], "max": 6},
                "players": [{"id": q.id, "level": q.g.board_level, "colors": q.g.board_colors, "position": q.g.board_pos,
                             "last": getattr(q.g, "board_last", 0), "got": getattr(q.g, "board_got", None), "catch_up": getattr(q.g, "board_catch_up", False), "score": getattr(q.g, "score", 0)} for q in self.room.contenders()],
            }
            out["rounds"] = None
            if stage:
                mine = self.stage_of(p.g.board_level) if hasattr(p.g, "board_level") else stage
                if help.get("dots") and self.stage == "draw" and p.id not in solved:
                    # warm-up help: only where lines still to come meet or cross (worked out once per picture)
                    if getattr(self, "junction_round", None) != self.round:
                        pts = getattr(self, "stroke_points", None) or [stroke_points(path) for path in self.pic[3]]
                        self.junction_list, self.junction_round = junctions(pts), self.round
                    out["dots"] = junction_dots(self.junction_list, n)
                out["board_race"]["stage"] = {"picture": stage, "picture_name": STAGES[stage]["name"], "mine": mine,
                                              "name": STAGES[mine]["name"], "note": STAGES[mine]["note"]}
        if self.room.phase == "over":
            out["gallery"] = getattr(self, "gallery", [])  # saved games predate the gallery
        return {"doodle": out}
