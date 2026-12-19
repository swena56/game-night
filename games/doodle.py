"""Doodle Dash: the computer draws a picture one stroke at a time and everyone races to type what it
is. Earlier guesses score more; a wrong guess uses an attempt. Strokes are only sent to
browsers as they start, so nobody can peek ahead."""
import random
import re
import time
import math
from bisect import bisect_right

from .base import Game, GameError
from .doodle_art import DRAWINGS, RETIRED_INDICES, SCENES, TIERS

DRAW_SECS = 18     # time to draw a whole picture
GRACE_SECS = 9     # extra guessing time once it's finished (hints get stronger)
REVEAL_SECS = 4.5  # pause on the answer before the next picture
BOARD_REVEAL_SECS = 8  # board race: long enough to watch the pieces move on the 3D board
MAX_TRIES = 2      # fallback for older saved games without an attempts setting
CHIME_SECS = 7     # default buzz-in answer window (also used for older saved games)
UNCHIME_SECS = 1.5  # #843: how long after chiming in you can take it back
CHIME_COOL = 3.0   # #844: seconds (of drawing) before someone whose chime ran out may chime in again
HINT_AT, LETTER_AT = 0.5, 0.85  # fraction drawn when blanks / the first letter appear
CATEGORY_AT = 0.3  # board race, expert stage: the category shows once this much is drawn
EXTRA_LETTERS = 3  # once the picture is done, up to this many more letters show through the last-chance time (a point less each)
BOARD_GROUPS = (("Animal", "Nature"), ("Food",), ("Place", "Vehicle", "Travel"), ("Thing", "Clothing", "Sport"))
BOARD_NAMES = ("Nature & animals", "Food", "Places & travel", "Everyday things")
BOARD_LIMIT = 60
SCENE_CHANCE = 0.4  # how often a picture that has scenes is drawn in one
BOARD_SPACES = 16  # colored spaces on each level's track; the gate to the next level sits after the last one
TWIST_CHANCE = 0.30  # chance of a twist picture from round 3 onwards
TWISTS = {
    "golden": ("✨", "Golden picture", "2× points!"),
    "flip": ("🙃", "Upside-down", "Drawn upside down until reveal"),
    "mirror": ("🪞", "Mirror sketch", "Flipped left-to-right until reveal"),
    "ghost": ("👻", "Vanishing ink", "Older lines fade while drawing"),
    "rainbow": ("🌈", "Rainbow marker", "Every line in a new color · +2 bonus"),
}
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


def stroke_min_secs(length):
    """Minimum animation slot for a pen stroke so tiny dots tap quickly while main lines take a full beat."""
    if length < 12.0:
        return 0.18
    if length < 30.0:
        return 0.32
    return 0.50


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


def partial_stroke(points, fraction, lengths=None, total=None):
    """Return only the portion reached by the virtual pen, without future coordinates."""
    if lengths is None:
        lengths = [math.dist(a, b) for a, b in zip(points, points[1:])]
    if total is None:
        total = sum(lengths)
    remaining = max(0, min(1, fraction)) * total
    visible = [points[0]]
    for i, length in enumerate(lengths):
        a = points[i]
        b = points[i + 1]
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
    return [[round(x, 1), round(y, 1), len(ids)] for x, y, ids in todo[:limit]]   # #847: how many lines meet there


def norm(text):
    t = re.sub(r"[^a-z ]", "", text.lower().replace("-", " ")).strip()
    t = re.sub(r"^(an?|the|some) ", "", t)
    return re.sub(r"\s+", "", t)


def is_answer(guess, names):
    """Right if it matches one of the picture's names, or is a near miss that isn't another picture's
    name (so "mouse" never passes for a house, nor "lock" for a clock)."""
    return guess in names or (guess not in ALL_NAMES and any(close(guess, n) for n in names))


def _singular_forms(w):
    """Normalized singular forms for common English plurals (berries→berry, leaves→leaf, foxes→fox, cats→cat)."""
    forms = {w}
    if len(w) > 3 and w.endswith("ies"):
        forms.add(w[:-3] + "y")
    if len(w) > 3 and w.endswith("ves"):
        forms.add(w[:-3] + "f")
        forms.add(w[:-3] + "fe")
    if len(w) > 3 and (w.endswith(("shes", "ches", "xes", "zes", "ses", "oes"))):
        forms.add(w[:-2])
    if len(w) > 2 and w.endswith("s"):
        forms.add(w[:-1])
    return forms


def close(a, b):
    """Exact, a plural, or one typo away (for answers of 5+ letters), counting swapped neighbours as one."""
    if a == b or a.rstrip("s") == b.rstrip("s") or (_singular_forms(a) & _singular_forms(b)):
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


def _edit_dist_le2(a, b):
    """True if Levenshtein distance between a and b is <= 2."""
    if abs(len(a) - len(b)) > 2:
        return False
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        curr = [i] + [0] * len(b)
        row_min = i
        for j, cb in enumerate(b, 1):
            v = min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + (0 if ca == cb else 1))
            curr[j] = v
            if v < row_min:
                row_min = v
        if row_min > 2:
            return False
        prev = curr
    return prev[-1] <= 2


def is_close_miss(text, answer, aliases):
    """True when a wrong guess is close: <=2 edits on longer words, a 4+ letter stem, or a shared compound word."""
    return bool(close_kind(text, answer, aliases))


def close_kind(text, answer, aliases):
    """#850: how a wrong guess is close, without giving anything away: "typo" (a letter or two off) or "root" (it
    shares a word or stem with the answer); None when it isn't close."""
    g = norm(text)
    if len(g) < 3:
        return None
    g_words = {w for w in re.findall(r"[a-z]+", text.lower().replace("-", " ")) if len(w) >= 4}
    for target in (answer, *aliases):
        t = norm(target)
        if not t:
            continue
        if len(t) >= 5 and _edit_dist_le2(g, t):
            return "typo"
    for target in (answer, *aliases):
        t = norm(target)
        if not t:
            continue
        if len(g) >= 4 and (t.startswith(g) or (len(t) >= 4 and g.startswith(t))):
            return "root"
        t_words = {w for w in re.findall(r"[a-z]+", target.lower().replace("-", " ")) if len(w) >= 4}
        if g_words and t_words and (g_words & t_words):
            return "root"
    return None


_ACTIVE_INDICES = tuple(i for i in range(len(DRAWINGS)) if i not in RETIRED_INDICES)
ALL_NAMES = {norm(x) for i in _ACTIVE_INDICES for x in [DRAWINGS[i][0], *DRAWINGS[i][2]]}
RECENT_LIMIT = 120
_HINT_FRACS = tuple(sorted({HINT_AT, LETTER_AT, *(v for st in STAGES.values() for v in (st["blanks"], st["letter"], CATEGORY_AT) if v)}))
_BY_CAT = {}
for _i in _ACTIVE_INDICES:
    _d = DRAWINGS[_i]
    _BY_CAT.setdefault(_d[1], []).append(_d[0])
_BOARD_BY_GROUP = [tuple(i for i in _ACTIVE_INDICES if DRAWINGS[i][1] in grp) for grp in BOARD_GROUPS]
_BOARD_BY_GROUP_TIER = [
    {t: tuple(i for i in grp if TIERS[i] == t) for t in (1, 2, 3)}
    for grp in _BOARD_BY_GROUP
]


class Doodle(Game):
    id = "doodle"
    skip_frame_snap = True  # replay records game events, not each interpolated pen update
    solo_bots = 2
    category = "party"
    howto = [
        "The computer draws a picture, one line at a time.",
        "Type what you think it is — everyone guesses at once.",
        "The sooner you get it, the more points. You get one guess per picture by default; the host can choose one, two or three.",
        "Letter blanks appear halfway through the drawing, then the first letter.",
        "In Levels mode, drawings get faster through three levels.",
        "In Board race, a right answer moves you 6 spaces if it's quick, down to 1 at the last second.",
        "To collect a color you must be standing on that color's space when you get the drawing. Collect all four on your level, then pass the gate to go up a level. First through the last gate wins (2 levels unless the room picks 1 or 3).",
        "Team sketch race: players alternate between two teams and share one position and colors; the first teammate to solve moves the team once per picture.",
        "Color bonus: collect the four colors in the displayed order for two extra spaces. Other orders still open the gate.",
        "Special spaces: 🛡️ safe spaces block send-backs; ⭐ lucky spaces move you one extra space; ❓ mystery spaces give one extra space, a missing color, or send you to GO if you have all four colors. Effects happen once per move.",
        "Optional send-back rule: when the first solver lands on an opponent, they challenge each other on the next picture. The first challenger to solve sends the other to GO; only a challenger with all four colors can be sent back. If neither solves, nobody is sent back. Teams challenge as a team. GO and safe spaces prevent challenges.",
        "Catch-up help: if you are a level behind and solve while on Start or a color you already have, collect one missing color.",
        "Board levels get harder: the leader's level picks the pictures (simple objects, then scenes, then tricky ones drawn in a mixed-up order), and your own level sets your help — blanks and a letter early on level 1, blanks late and no letters on the expert level. Fall behind and you get more help.",
        "🔔 Chime in first: tap Chime (or just send a guess) to take the picture. The drawing waits while you answer; the host can choose 7, 12 or 20 seconds. Only the first right answer counts.",
        "🎲 Picture twists: occasional rounds spice things up — ✨ Golden (2× points), 🙃 Upside-down, 🪞 Mirror, 👻 Vanishing ink, or 🌈 Rainbow (+2 bonus).",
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
        "attempts": ("Attempts per picture", [(1, "1"), (2, "2"), (3, "3")], 1),
        "answer_time": ("Buzz-in answer time", [(7, "7 seconds"), (12, "12 seconds"), (20, "20 seconds")], CHIME_SECS),
        "drawtime": ("Drawing speed", [(18, "Normal (18 s)"), (12, "⚡ Quick (12 s)"), (25, "🐢 Slow (25 s)")], 18),
        "progression": ("Progression", [("classic", "Classic"), ("levels", "Levels"), ("board", "🎲 Board race")], "board"),
        "board_levels": ("Board levels", [(1, "1 (quick)"), (2, "2"), (3, "3 (long)")], 2),
        "team_race": ("Board teams", [(False, "Individual"), (True, "Two teams")], False),
        "color_bonus": ("Board color order bonus", [(True, "On"), (False, "Off")], False),
        "safe_spaces": ("Board safe spaces", [(True, "On"), (False, "Off")], False),
        "lucky_spaces": ("Board lucky spaces", [(True, "On"), (False, "Off")], False),
        "mystery_spaces": ("Board mystery spaces", [(True, "On"), (False, "Off")], False),
        "send_back": ("Board send-back rule", [(True, "On"), (False, "Off")], False),
        "catch_up": ("Board catch-up help", [(True, "On"), (False, "Off")], True),
        "twists": ("Picture twists", [(True, "🎲 On"), (False, "Off")], True),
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
            self.queue = []  # filled one picture at a time, at the leader's stage (see pick_board_picture)
            self.board_lazy = True
            self.board_layouts = [board_layout(rng) for _ in range(3)]
        else:
            need = min(self.s["pictures"], len(_ACTIVE_INDICES))
            recent = set(getattr(self.room, "doodle_recent", ()))
            fresh = [i for i in _ACTIVE_INDICES if i not in recent]
            if len(fresh) >= need:
                self.queue = rng.sample(fresh, need)
            else:
                rest = [i for i in _ACTIVE_INDICES if i in recent]
                self.queue = fresh + rng.sample(rest, need - len(fresh))
                rng.shuffle(self.queue)
        self.round = 0
        self.gallery = []
        self.board_winner = None
        self.board_challenges = []
        self.color_orders = [rng.sample(range(4), 4) for _ in range(3)]
        for index, p in enumerate(seated):
            p.g.board_team = index % 2
            p.g.board_order_progress = 0
            p.g.board_order_failed = False
            p.g.score = 0
            p.g.got = 0
            p.g.run = 0
            p.g.best_run = 0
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
        """The next board-race picture: categories in turn, the stage's tiers first, avoiding repeats."""
        g_idx = (self.round - 1) % 4
        tiers = STAGES[self.picture_stage()]["tiers"]
        used = set(self.queue)
        recent = set(getattr(self.room, "doodle_recent", ()))
        rng = getattr(self, "rng", random)
        tier_pool = [i for t in tiers for i in _BOARD_BY_GROUP_TIER[g_idx][t] if i not in used]
        if tier_pool:
            fresh = [i for i in tier_pool if i not in recent]
            return rng.choice(fresh or tier_pool)
        group_pool = [i for i in _BOARD_BY_GROUP[g_idx] if i not in used]
        if group_pool:
            fresh = [i for i in group_pool if i not in recent]
            return rng.choice(fresh or group_pool)
        all_pool = [i for i in _ACTIVE_INDICES if i not in used]
        if all_pool:
            fresh = [i for i in all_pool if i not in recent]
            return rng.choice(fresh or all_pool)
        return rng.choice(_ACTIVE_INDICES)

    def picture_limit(self):
        return BOARD_LIMIT if getattr(self, "board_lazy", False) else len(self.queue)

    def board_layout(self, level):
        layouts = getattr(self, "board_layouts", None)
        if not layouts:  # board races saved before the colored tracks
            layouts = self.board_layouts = [[i % 4 for i in range(BOARD_SPACES)] for _ in range(3)]
        return layouts[level - 1]

    def on_restore(self, shift):
        self.skew -= shift  # the picture resumes where it was when the server stopped

    def team_members(self, p):
        if not self.s.get("team_race", False) or not hasattr(p.g, "board_team"):
            return [p]
        return [q for q in self.room.contenders() if getattr(q.g, "board_team", None) == p.g.board_team]

    def sync_team(self, p):
        for q in self.team_members(p):
            if q.id != p.id:
                for field in ("board_level", "board_colors", "board_pos", "board_order_progress", "board_order_failed"):
                    setattr(q.g, field, getattr(p.g, field, 0))

    def late_join(self, p):
        """Start guessing straight away, at 0 points."""
        p.g.score = 0
        p.g.got = 0
        p.g.run = 0
        p.g.best_run = 0
        p.g.board_level = 1
        p.g.board_colors = 0
        p.g.board_pos = 0
        p.g.board_last = 0
        p.g.board_order_progress = 0
        p.g.board_order_failed = False
        p.g.board_move_round = None  # #1584: has not moved in any picture yet
        if self.s.get("team_race", False):
            others = [q for q in self.room.contenders() if q.id != p.id and hasattr(q.g, "board_team")]
            counts = [sum(q.g.board_team == i for q in others) for i in range(2)]
            p.g.board_team = 0 if counts[0] <= counts[1] else 1
            mate = next((q for q in others if q.g.board_team == p.g.board_team), None)
            if mate:
                self.sync_team(mate)
            # #1584: say which team the newcomer joined, so the table doesn't wonder who they're with
            self.room.add_log(f"🧩 {p.name} joins Team {p.g.board_team + 1}" + (f" with {mate.name}." if mate else "."))

    def new_picture(self):
        self.mark_round()
        self.round += 1
        # #1583: nobody carries last round's move into this one: a teammate who doesn't move keeps 0 steps
        for q in self.room.contenders():
            if hasattr(q.g, "board_last"):
                q.g.board_last = q.g.board_die = q.g.board_bonus = 0
                q.g.board_extra = None
        self.board_challenges = [c for c in getattr(self, "board_challenges", []) if c["round"] >= self.round]
        if getattr(self, "board_lazy", False):
            self.queue.append(self.pick_board_picture())
        stage = self.picture_stage()
        self.pic_stage = stage
        pic_idx = self.queue[self.round - 1]
        recent = getattr(self.room, "doodle_recent", None)
        if not isinstance(recent, list):
            self.room.doodle_recent = recent = []
        recent.append(pic_idx)
        if len(recent) > RECENT_LIMIT:
            del recent[:-RECENT_LIMIT]
        original = DRAWINGS[pic_idx]
        # Sometimes the same picture in a scene ("cat in the rain"): same answer, a few prop strokes after it.
        looks = SCENES.get(original[0], [])
        chance = STAGES[stage]["scene"] if stage else SCENE_CHANCE
        rng = getattr(self, "rng", random)
        scene = rng.choice(looks) if looks and rng.random() < chance else None
        self.scene = scene["phrase"] if scene else None
        self.twist = None
        if self.round >= 3 and self.s.get("twists", True) and rng.random() < TWIST_CHANCE:
            prev = getattr(self, "last_twist", None)
            pool = [k for k in TWISTS if k != prev]
            self.twist = rng.choice(pool)
            self.last_twist = self.twist
        paths = scene["strokes"] if scene else original[3]
        # Compound paths contain separate pen strokes; reveal those individually.
        strokes = [part for path in paths for part in re.split(r'(?=M)', path) if part.strip()]
        prop_start = scene.get("prop_start") if scene else None
        prop_flags = [prop_start is not None and i >= prop_start for i in range(len(strokes))]
        if stage == 3 and len(strokes) > 2:  # 🧩 expert pictures draw their lines in a mixed-up order, the outline last
            order = list(range(1, len(strokes)))
            random.Random(f"{getattr(self.room, 'code', '')} {self.round} {original[0]}").shuffle(order)  # #1581: per room
            order.append(0)
            strokes = [strokes[i] for i in order]
            prop_flags = [prop_flags[i] for i in order]
        self.prop_indices = [i for i, is_p in enumerate(prop_flags) if is_p]
        self.pic = (original[0], original[1], [*original[2], *([scene["phrase"]] if scene else [])], strokes)
        self.stroke_points = [stroke_points(path) for path in strokes]
        self.stroke_seg_lengths = [[math.dist(a, b) for a, b in zip(pts, pts[1:])] for pts in self.stroke_points]
        self.stroke_totals = [sum(ls) for ls in self.stroke_seg_lengths]
        self._partial_cache = None
        self._dots_cache = {}
        self._extra_spots = None
        self.ink_stamp = None
        lengths = [max(0.01, tot) for tot in self.stroke_totals]
        total_len = sum(lengths)
        # Short dots/ticks animate briskly instead of stalling on a flat 0.7 s floor; spread the rest by length.
        mins = [stroke_min_secs(length) for length in lengths]
        self.stroke_minimum_time = sum(mins)
        self.stage = "draw"
        self.t0 = self.now() + 1.0  # a beat to read the category
        self.per = self.draw_secs() / len(self.pic[3])
        remaining = max(0.0, self.draw_secs() - self.stroke_minimum_time)
        self.stroke_durations = [m + remaining * length / total_len for m, length in zip(mins, lengths)]
        self.stroke_starts = [0.0]
        for duration in self.stroke_durations[:-1]:
            self.stroke_starts.append(self.stroke_starts[-1] + duration)
        self.end = self.t0 + self.draw_secs() + GRACE_SECS
        self.solvers = []  # [(pid, points)] in order
        self.solve_times = []  # [(pid, elapsed_secs, frac)] in order
        self.guesses = []  # attempted answers for the post-game gallery
        self.sent = 0  # strokes browsers have been told about; each new one is a clock event
        self.tries = {}  # wrong guesses (and chimes that ran out) per player on this picture
        self.close_misses = {}  # per player: whether their latest miss was close
        self.chime = None  # 🔔 chime-in mode: {"pid", "at", "until"[, "bot_text", "bot_at"]}
        self.chime_cool = {}  # #844: pid -> game time before which they can't chime in again
        self.room.deadline = self.end - self.skew
        self.plan_bots()
        if self.s.get("progression") == "levels" and (self.round == 1 or ((self.round - 2) * 3 // len(self.queue)) + 1 != self.level()):
            self.room.add_log(f"🏁 Level {self.level()} of 3 — {self.draw_secs():g} seconds to draw!", "big")
        if stage:  # the category stays on the paper: the log would give it away to expert players early
            self.room.add_log(f"🖍️ Picture {self.round} · {STAGES[stage]['name']}.")
        else:
            self.room.add_log(f"🖍️ Picture {self.round}/{len(self.queue)} — category: {self.pic[1]}.")
        if self.twist:
            icon, label, desc = TWISTS[self.twist]
            self.room.add_log(f"{icon} Twist! {label} — {desc}", "power")

    def plan_bots(self):
        """Each bot 'recognises' the picture at a random point in the drawing (sooner when harder), types
        for a moment, and sometimes blurts out a wrong guess first. Now and then a bot doesn't get it at all and
        sits the picture out (more often when it's easy, or the picture is harder)."""
        self.plans = []
        answer, cat = self.pic[0], self.pic[1]
        rng = getattr(self, "rng", random)  # #1580: the game's own seeded rng, not the global one
        decoys = [name for name in _BY_CAT.get(cat, ()) if name != answer]
        for p in self.room.contenders():
            if not p.bot:
                continue
            mu, wrong, skip = BOT_STYLE[p.bot]
            harder = (getattr(self, "pic_stage", None) or 1) - 1
            if rng.random() < skip + 0.05 * harder:
                continue  # stumped: no guess from this bot this picture
            mu += 0.07 * harder  # harder pictures take bots longer too
            # #848: a twisted picture (upside down, mirrored, fading ink) or extra scene props slow them down too
            mu += {"flip": 0.1, "mirror": 0.07, "ghost": 0.08}.get(getattr(self, "twist", None), 0)
            if getattr(self, "scene", None):
                mu += 0.05
            f = rng.gauss(mu, 0.17)
            at = self.t0 + max(0.12, f) * self.draw_secs() + rng.uniform(1.2, 2.8)
            if rng.random() < wrong and decoys:
                self.plans.append((max(self.t0 + 2, at - rng.uniform(2, 5)), p.id, rng.choice(decoys)))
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
        draw_now = self.draw_now()
        draw_secs = self.draw_secs()
        for frac in _HINT_FRACS:
            at = self.t0 + frac * draw_secs
            if at > draw_now:
                times.append(at)
        for k in range(1, EXTRA_LETTERS + 1):  # the late letters, spread through the last-chance time
            at = self.t0 + draw_secs + k * GRACE_SECS / (EXTRA_LETTERS + 1)
            if at > draw_now:
                times.append(at)
                break
        return min(times)

    # -- clock hooks: the room polls bot_ready/bot_tick; on_timeout fast-forwards (and ends pictures)

    def bot_ready(self):
        return self.room.phase == "playing" and self.now() >= self.next_event()

    def bot_tick(self):
        self.process()

    def _partial_for(self, n, now):
        """Return the cached partial SVG path for stroke index n-1 at time `now`."""
        starts = getattr(self, "stroke_starts", None)
        durations = getattr(self, "stroke_durations", None)
        stroke_start = (starts[n - 1] if starts and n <= len(starts) else (n - 1) * self.per) if n else 0
        stroke_per = durations[n - 1] if n and durations and n <= len(durations) else self.per
        stroke_frac = (now - self.t0 - stroke_start) / stroke_per
        paths = getattr(self, "stroke_points", None)
        points = paths[n - 1] if paths and n <= len(paths) else stroke_points(self.pic[3][n - 1])
        seg_lens = getattr(self, "stroke_seg_lengths", None)
        totals = getattr(self, "stroke_totals", None)
        use_pre = paths and seg_lens and totals and n <= len(seg_lens) and len(points) == len(seg_lens[n - 1]) + 1
        cache = getattr(self, "_partial_cache", None)
        key = (self.round, n, round(stroke_frac, 4), points[0], points[-1])
        if cache and cache[0] == key:
            return cache[1]
        part = partial_stroke(points, stroke_frac, seg_lens[n - 1] if use_pre else None, totals[n - 1] if use_pre else None)
        self._partial_cache = (key, part)
        return part

    def frame(self, now):
        """Stream mid-stroke ink deltas over push_fast; trigger a full view bump only on stroke boundaries."""
        if self.stage != "draw":
            return False
        shown = self.shown()
        draw_now = self.draw_now()
        draw_secs = self.draw_secs()
        elapsed = max(0, draw_now - self.t0)
        stamp = (shown, int(elapsed * 10)) if shown and elapsed < draw_secs else (shown, -1)
        prev = getattr(self, "ink_stamp", None)
        if stamp == prev:
            return False
        self.ink_stamp = stamp
        prev_shown = prev[0] if prev else getattr(self, "sent", 0)
        self.sent = shown
        if prev is None or shown != prev_shown or stamp[1] == -1:
            return True
        with self.room.cond:
            self.room.push_fast({
                "r": self.round,
                "i": shown - 1,
                "d": self._partial_for(shown, draw_now),
                "drawn": round(min(1.0, max(0.0, elapsed / draw_secs)), 4),
                "left": round(max(0.0, self.end - draw_now), 3),
            })
        return False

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
                    cool = getattr(self, "chime_cool", None)
                    if not isinstance(cool, dict):
                        self.chime_cool = cool = {}
                    cool[p.id] = self.now() + CHIME_COOL
                    self.miss(p)
            return
        self.sent = self.shown()
        while self.plans and self.plans[0][0] <= now and self.stage == "draw" and not self.chime:
            _, pid, text = self.plans.pop(0)
            p = self.room.players.get(pid)
            if p and not p.eliminated and pid not in dict(self.solvers) and self.tries_left(p) > 0:
                wait = getattr(self, "chime_cool", {}).get(pid, 0) - now
                if self.s["mode"] == "chime" and wait > 0:
                    self.plans.append((now + wait + 0.1, pid, text))
                    self.plans.sort()
                    continue
                if self.s["mode"] == "chime":
                    self.ring(p, bot_text=text)
                else:
                    self.guess(p, text)
        if self.stage == "draw" and not self.chime and now >= self.end:
            self.reveal(None)

    # -- guesses

    def act(self, p, a):
        kind = a.get("type")
        if kind not in ("guess", "chime", "unchime"):
            raise GameError("Unknown action.")
        if kind == "unchime":
            return self.unchime(p)
        if p.spectator or p.eliminated or not hasattr(p.g, "score"):
            raise GameError("You're watching this game.")
        text = a.get("text")
        if kind == "guess" and (not isinstance(text, str) or not text.strip() or len(text) > 40):
            raise GameError("Type a guess (up to 40 letters).")
        if self.stage != "draw" or self.draw_now() < self.t0:
            raise GameError("Wait for the next picture.")
        # The ticker advances expired clocks asynchronously, so reject actions at
        # the deadline even if it has not yet processed the timeout.
        chime = getattr(self, "chime", None)
        if chime and self.now() >= chime["until"]:
            raise GameError("The chime answer time is up.")
        if not chime and self.now() >= self.end:
            raise GameError("Time is up for this picture.")
        if p.id in dict(self.solvers):
            raise GameError("You already got this one!")
        if self.tries_left(p) <= 0:
            raise GameError("You've used all your guesses on this picture.")
        chimed = self.s["mode"] == "chime"
        if kind == "chime" and not chimed:
            raise GameError("Chiming in is for 🔔 Chime in first games.")
        if chime and chime["pid"] != p.id:
            who = self.room.players.get(chime["pid"])
            raise GameError(f"{who.name if who else 'Someone'} chimed in first.")
        if kind == "guess" and chimed and not chime:
            # #1579: answering in chime mode rings the chime for you, so a typed guess is never refused for want of one
            wait = getattr(self, "chime_cool", {}).get(p.id, 0) - self.now()
            if wait > 0:
                raise GameError(f"Catch your breath: you can chime in again in {math.ceil(wait)}s.")
            self.ring(p)
        if kind == "chime":
            if not chime:
                wait = getattr(self, "chime_cool", {}).get(p.id, 0) - self.now()
                if wait > 0:
                    raise GameError(f"Catch your breath: you can chime in again in {math.ceil(wait)}s.")
                self.ring(p)
        else:
            self.guess(p, text.strip())

    def ring(self, p, bot_text=None):
        """🔔 p chimes in: the drawing stops and only p may answer, for the configured answer time."""
        now = self.now()
        secs = self.answer_time()
        self.chime = {"pid": p.id, "at": now, "until": now + secs, "secs": secs}
        if bot_text:
            rng = getattr(self, "rng", random)  # #1580
            # #849: a bot thinks for a moment like anyone would, longer when it's less sure, and now and then
            # freezes up and lets the time run out
            style = {"easy": (0.14, 0.55), "normal": (0.07, 0.4), "hard": (0.03, 0.25)}.get(p.bot, (0.07, 0.4))
            if rng.random() < style[0]:
                at = now + secs + 1           # never answers: the chime runs out
            else:
                at = now + min(secs - 0.4, rng.uniform(0.8, max(1.0, secs * style[1] + 1.2)))
            self.chime.update(bot_text=bot_text, bot_at=at)
        self.room.deadline = self.chime["until"] - self.skew
        self.moment(f"🔔 {p.name} chimed in!", "info", "tag")

    def unchime(self, p):
        """#843: a chime rung by a stray key can be taken back straight away: no try spent, a short cooldown."""
        chime = getattr(self, "chime", None)
        if not chime or chime["pid"] != p.id or self.stage != "draw":
            raise GameError("Nothing to take back.")
        if self.now() - chime["at"] > UNCHIME_SECS:
            raise GameError("Too late to take it back: answer!")
        self.release_chime()
        cool = getattr(self, "chime_cool", None)
        if not isinstance(cool, dict):
            self.chime_cool = cool = {}
        cool[p.id] = self.now() + CHIME_COOL
        self.room.add_log(f"↩ {p.name} takes the chime back.")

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
        # #1578: forget the ink stamp and send a full view now, so clients resume at once, not at the next 100 ms tick
        self.ink_stamp = None
        with self.room.cond:
            self.room.bump()

    def miss(self, p):
        """A wrong guess (or a chime that ran out) spends one of the player's tries."""
        self.tries = getattr(self, "tries", None) or {}
        self.tries[p.id] = self.tries.get(p.id, 0) + 1
        if self.tries[p.id] >= self.max_tries():
            self.room.add_log(f"🚫 {p.name} is out of guesses for this picture.")
        solved = dict(self.solvers)
        if self.stage == "draw" and all(q.id in solved or self.tries_left(q) <= 0 for q in self.room.contenders()):
            self.reveal(None)

    def board_side(self, p):
        return f"team:{p.g.board_team}" if self.s.get("team_race", False) else f"player:{p.id}"

    def resolve_challenges(self, p):
        side = self.board_side(p)
        for challenge in getattr(self, "board_challenges", []):
            if challenge["round"] != self.round or challenge.get("resolved") or side not in challenge["sides"]:
                continue
            rival = next(s for s in challenge["sides"] if s != side)
            loser = next((q for q in self.room.contenders() if self.board_side(q) == rival), None)
            challenge["resolved"] = True
            if loser and loser.g.board_colors == 15:
                loser.g.board_pos = 0
                for mate in self.team_members(loser):
                    mate.g.board_sent_back_round = self.round
                self.sync_team(loser)
                self.room.add_log(f"💥 {p.name} wins the challenge! {loser.name} goes back to GO.", "power")
            elif loser:
                self.room.add_log(f"🛡️ {p.name} wins the challenge, but {loser.name} is safe without all four colors.", "power")

    def board_move(self, p, frac, first=False):
        """Getting the drawing collects the color of the space you're standing on, then moves you along this level's
        track; the gate takes you up a level once all four colors are in hand."""
        steps = board_steps(frac, self.help_for(p)["min_steps"])
        p.g.board_up = False
        p.g.board_last = steps
        p.g.board_die = steps
        p.g.board_bonus = 0
        p.g.board_extra = None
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
        if self.s.get("color_bonus", False) and p.g.board_got is not None and not getattr(p.g, "board_order_failed", False):
            orders = getattr(self, "color_orders", [list(range(4))] * 3)
            progress = getattr(p.g, "board_order_progress", 0)
            if progress < 4 and p.g.board_got == orders[p.g.board_level - 1][progress]:
                p.g.board_order_progress = progress + 1
                if p.g.board_order_progress == 4:
                    steps += 2
                    p.g.board_bonus = 2
                    p.g.board_last = steps
                    self.room.add_log(f"🌈 {p.name} completed the color order: +2 spaces!", "power")
            else:
                p.g.board_order_failed = True
        target = p.g.board_pos + steps
        if target > BOARD_SPACES:  # past the last space: the gate
            if p.g.board_colors == 15:
                if p.g.board_level >= self.board_levels():
                    self.board_winner = p.id
                    p.g.board_pos = BOARD_SPACES + 1  # through the last gate: on the trophy (the board's finale shows it)
                    self.sync_team(p)
                    self.room.add_log(f"🏆 {p.name} moves {steps} and goes through the last gate!", "big")
                    return
                p.g.board_level += 1
                p.g.board_up = True
                p.g.board_colors = 0
                p.g.board_pos = 0
                p.g.board_order_progress = 0
                p.g.board_order_failed = False
                self.sync_team(p)
                self.room.add_log(f"🏁 {p.name} moves {steps} through the gate to level {p.g.board_level}!", "big")
                self.moment(f"🏁 {p.name}: level {p.g.board_level}!", "gold", "win")
                return
            target -= BOARD_SPACES + 1
            missing = ", ".join(BOARD_NAMES[i] for i in range(4) if not p.g.board_colors & (1 << i))
            self.room.add_log(f"🔁 {p.name} reached the gate without {missing} — around again!")
        # Special effects resolve once, before collisions. Bonus moves wrap at GO and never chain.
        if target in (4, 12) and self.s.get("lucky_spaces", False):
            target += 1
            p.g.board_last += 1  # #1582: the extra hop counts in the steps shown and timed
            p.g.board_extra = "lucky"
            self.room.add_log(f"⭐ {p.name} found a lucky space: +1 space!", "power")
        elif target in (6, 14) and self.s.get("mystery_spaces", False):
            effect = self.rng.choice(("move", "color", "go"))
            missing = [i for i in range(4) if not p.g.board_colors & (1 << i)]
            if effect == "go" and p.g.board_colors != 15:
                effect = "move"
            if effect == "color" and (not missing or (self.s.get("color_bonus", False) and len(missing) == 1)):
                effect = "move"
            if effect == "move":
                target += 1
                p.g.board_last += 1  # #1582: the extra hop counts in the steps shown and timed
                text = "+1 space"
            elif effect == "color":
                color = self.rng.choice(missing)
                p.g.board_colors |= 1 << color
                if self.s.get("color_bonus", False) and not getattr(p.g, "board_order_failed", False):
                    order = getattr(self, "color_orders", [list(range(4))] * 3)[p.g.board_level - 1]
                    progress = getattr(p.g, "board_order_progress", 0)
                    if progress < 4 and color == order[progress]:
                        p.g.board_order_progress = progress + 1
                    else:
                        p.g.board_order_failed = True
                text = f"collects {BOARD_NAMES[color]}"
            else:
                target = 0
                text = "back to GO"
            p.g.board_extra = "mystery_" + effect
            self.room.add_log(f"❓ {p.name}'s mystery: {text}!", "power")
        # #1582: a bonus hop never runs past the last space: the gate takes it (never a wrap on top of a wrap)
        target = min(target, BOARD_SPACES)
        p.g.board_pos = target
        self.sync_team(p)
        safe = self.s.get("safe_spaces", False) and target in (3, 11)
        if first and target and not safe and self.s.get("send_back", False):
            for other in self.room.contenders():
                if other.id != p.id and (p.g.board_colors == 15 or getattr(other.g, "board_colors", 0) == 15) and (not self.s.get("team_race", False) or getattr(other.g, "board_team", None) != getattr(p.g, "board_team", None)) and getattr(other.g, "board_level", None) == p.g.board_level and getattr(other.g, "board_pos", None) == target:
                    sides = [self.board_side(p), self.board_side(other)]
                    challenges = getattr(self, "board_challenges", None)
                    if challenges is None:
                        self.board_challenges = challenges = []
                    if not any(c["round"] == self.round + 1 and set(c["sides"]) == set(sides) for c in challenges):
                        challenges.append({"round": self.round + 1, "sides": sides, "players": [p.id, other.id], "resolved": False})
                        self.room.add_log(f"⚔️ {p.name} challenges {other.name}! First to solve the next picture wins; only a rival with all four colors goes to GO.", "power")
        landed = self.board_layout(p.g.board_level)[target - 1] if target else None
        if landed is None:
            where = "lands on Start"
        elif p.g.board_colors & (1 << landed):
            where = f"lands on {BOARD_NAMES[landed]} (already has it)"
        else:
            where = f"lands on {BOARD_NAMES[landed]} — get the next drawing to collect it"
        extra = {"lucky": " (+1 ⭐)", "mystery_move": " (+1 ❓)", "mystery_go": " (❓ back to GO)"}.get(p.g.board_extra, "")
        p.g.board_landed = landed
        self.room.add_log(f"🎲 {p.name} moves {steps}{extra} and {where}.")

    def guess(self, p, text):
        answer, _, aliases, _ = self.pic
        g = norm(text)
        accepted = bool(g and is_answer(g, {norm(x) for x in [answer, *aliases]}))
        guesses = getattr(self, "guesses", None)
        if not isinstance(guesses, list):
            self.guesses = guesses = []
        if len(guesses) < 120:
            guesses.append({"pid": p.id, "text": text, "accepted": accepted, "round": self.round})
        if getattr(self, "chime", None) and not accepted:
            self.release_chime()  # a right answer keeps the clock stopped at the chime for its move
        if accepted:
            at = self.draw_now()
            frac = min(1.0, max(0.0, (at - self.t0) / self.draw_secs()))
            pts = 3 + round(7 * (1 - frac)) + (2 if self.s["mode"] == "all" and not self.solvers else 0)
            pts = max(1, pts - len(self.extra_letters(self.help_for(p))))  # the late letters make it easier, so it's worth less
            twist = getattr(self, "twist", None)
            if twist == "golden":
                pts *= 2
            elif twist == "rainbow":
                pts += 2
            self.solvers.append((p.id, pts))
            solve_times = getattr(self, "solve_times", None)
            if not isinstance(solve_times, list):
                self.solve_times = solve_times = []
            solve_times.append((p.id, round(max(0.0, at - self.t0), 1), round(frac, 2)))
            if frac < 0.25:
                self.award(p, "quick")
            p.g.score += pts
            p.g.got += 1
            if self.s.get("progression") == "board":
                self.resolve_challenges(p)
                mates = self.team_members(p)
                already_moved = self.s.get("team_race", False) and any(getattr(q.g, "board_move_round", None) == self.round for q in mates)
                if not already_moved:
                    p.g.board_move_round = self.round
                    self.board_move(p, (at - self.t0) / (self.draw_secs() + GRACE_SECS), first=len(self.solvers) == 1)
            # 🔥 on a roll: the third picture in a row pays one more, and the table hears about it
            p.g.run = getattr(p.g, "run", 0) + 1
            p.g.best_run = max(getattr(p.g, "best_run", 0), p.g.run)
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
            close_misses = getattr(self, "close_misses", None)
            if not isinstance(close_misses, dict):
                self.close_misses = close_misses = {}
            close_misses[p.id] = close_kind(text, answer, aliases)
            self.room.add_log(f"❌ {p.name}: “{text[:40]}”")
            self.miss(p)

    def reveal(self, winner):
        if self.stage != "draw":
            return
        if not isinstance(getattr(self, "gallery", None), list):
            self.gallery = []
        if not isinstance(getattr(self, "guesses", None), list):
            self.guesses = []
        answer = self.pic[0]
        got = {pid for pid, _ in self.solvers}
        broken = []
        for q in self.room.contenders():
            if q.id not in got and hasattr(q.g, "run"):
                if q.g.run >= 3 and winner and winner.id != q.id:
                    broken.append((q.name, q.g.run))
                q.g.run = 0
        if broken and winner:
            victim, streak_n = max(broken, key=lambda x: x[1])
            self.moment(f"💥 {winner.name} broke {victim}'s {streak_n}-streak!", "gold", "tag")
        self.chime = None
        if self.s["mode"] in ("race", "chime") and winner:
            pts = dict(self.solvers)[winner.id]
            self.room.add_log(f"⚡ {winner.name} got it first — it's a {answer}! +{pts}", "big")
        elif self.solvers:
            self.room.add_log(f"🎨 It was a {answer}! {len(self.solvers)} got it.", "big")
        else:
            self.room.add_log(f"🎨 Nobody got it — it was a {answer}.", "big")
        solve_times = getattr(self, "solve_times", None) or []
        fastest = min(solve_times, key=lambda x: (x[1], x[2])) if solve_times else None
        entry = {
            "round": self.round, "category": self.pic[1], "answer": answer, "scene": getattr(self, "scene", None),
            "twist": getattr(self, "twist", None),
            "aliases": list(self.pic[2]), "strokes": list(self.pic[3]),
            "solvers": [[pid, pts] for pid, pts in self.solvers],
            "guesses": list(self.guesses),
        }
        props = getattr(self, "prop_indices", None)
        if props:
            entry["props"] = list(props)
        if fastest:
            entry["fastest"] = {"pid": fastest[0], "secs": fastest[1], "frac": fastest[2]}
        self.gallery.append(entry)
        self.stage = "reveal"
        if self.s.get("progression") != "board":
            secs = REVEAL_SECS
        elif getattr(self, "board_lazy", False):
            movers = [q for q in self.room.contenders() if q.id in got and (not self.s.get("team_race", False) or getattr(q.g, "board_move_round", None) == self.round)]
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
            if self.s.get("team_race", False):
                team = self.team_members(winner)
                return r.finish(winner, f"🏆 Team {winner.g.board_team + 1} wins the board race!", team_winner_ids=[q.id for q in team])
            return r.finish(winner, f"🏆 {winner.name} went through the last gate{f' of {n} levels' if n > 1 else ''}!")
        if self.s.get("progression") == "board":
            key = lambda q: (q.g.board_level, q.g.board_colors.bit_count(), q.g.board_pos, q.g.score)
            ranked = sorted(r.contenders(), key=key, reverse=True)
            if self.s.get("team_race", False):
                ranked = list({q.g.board_team: q for q in reversed(ranked)}.values())
                key = lambda q: (q.g.board_level, q.g.board_colors.bit_count(), q.g.board_pos, sum(getattr(m.g, "score", 0) for m in self.team_members(q)))
                ranked.sort(key=key, reverse=True)
            if len(ranked) > 1 and key(ranked[0]) == key(ranked[1]):
                return r.finish(None, "🤝 Board race ends in a tie!", draw=True)
            if self.s.get("team_race", False):
                winner = ranked[0]
                return r.finish(winner, f"🏆 Team {winner.g.board_team + 1} leads the board after {self.round} pictures!", team_winner_ids=[q.id for q in self.team_members(winner)])
            return r.finish(ranked[0], f"🏆 {ranked[0].name} leads the board after {self.round} pictures!")
        ranked = sorted(r.contenders(), key=lambda q: -q.g.score)
        text = " · ".join(f"{q.name} {q.g.score}" for q in ranked)
        if len(ranked) > 1 and ranked[0].g.score == ranked[1].g.score:
            return r.finish(None, f"🤝 It's a tie! {text}", draw=True)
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
        cached = getattr(self, "_extra_spots", None)
        if cached and cached[0] == self.round and cached[1] == answer:
            spots = cached[2]
        else:
            spots = [i for i, ch in enumerate(answer) if ch not in (" ", "-") and i > 0]
            random.Random(f"{getattr(self.room, 'code', '')} {self.round} {answer}").shuffle(spots)  # #1581: per room
            self._extra_spots = (self.round, answer, spots)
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
        return "".join(ch if (ch in (" ", "-") or (i == 0 and letter) or i in extra) else "_" for i, ch in enumerate(answer))

    def view(self, p):
        now = self.draw_now()
        draw_secs = self.draw_secs()
        n = len(self.pic[3]) if self.stage == "reveal" else self.shown()
        frac = (now - self.t0) / draw_secs
        solved = dict(self.solvers)
        starts = getattr(self, "stroke_starts", None)
        durations = getattr(self, "stroke_durations", None)
        stroke_start = (starts[n - 1] if starts and n <= len(starts) else (n - 1) * self.per) if n else 0
        stroke_per = durations[n - 1] if n and durations and n <= len(durations) else self.per
        visible_strokes = list(self.pic[3][:n])
        if self.stage == "draw" and n:
            visible_strokes[-1] = self._partial_for(n, now)
        prog = self.s.get("progression")
        positions = None
        if prog == "levels":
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
        twist_id = getattr(self, "twist", None)
        twist_info = {"id": twist_id, "icon": TWISTS[twist_id][0], "name": TWISTS[twist_id][1], "note": TWISTS[twist_id][2]} if twist_id in TWISTS else None
        runs = {q.id: getattr(q.g, "run", 0) for q in self.room.contenders() if getattr(q.g, "run", 0) >= 2}
        visible_props = [i for i in getattr(self, "prop_indices", ()) if i < n]
        out = {
            "stage": self.stage, "round": self.round, "rounds": len(self.queue), "category": None if hide_cat else self.pic[1],
            "level": self.level() if prog == "levels" else None,
            "board": positions,
            "strokes": visible_strokes, "props": visible_props, "partial_ink": self.stage == "draw", "age": max(0.0, now - (self.t0 + stroke_start)) if n else 0,
            "per": stroke_per, "hint": self.hint(frac, help),
            "answer": self.pic[0] if self.stage == "reveal" or p.id in solved else None,
            "scene": getattr(self, "scene", None) if self.stage == "reveal" else None,
            "twist": twist_info, "runs": runs,
            "solvers": [[pid, pts] for pid, pts in self.solvers], "mode": self.s["mode"],
            "standings": self.standings() if self.stage == "reveal" else None,
            "left": max(0.0, self.end - now),
            "tries_left": self.tries_left(p) if hasattr(p.g, "score") else 0, "max_tries": self.max_tries(), "answer_time": self.answer_time(),
            "close_miss": bool(getattr(self, "close_misses", {}).get(p.id, False)) if self.stage == "draw" else False,
            "close_kind": (getattr(self, "close_misses", {}).get(p.id) or None) if self.stage == "draw" and isinstance(getattr(self, "close_misses", {}).get(p.id), str) else None,
            # #857: once I'm out of guesses (or watching, or solved) I see the table's recent misses; close ones are
            # masked so the feed never walks anyone to the answer
            "feed": ([{"pid": x["pid"], "text": "🔥 (close)" if close_kind(x["text"], self.pic[0], self.pic[2]) else x["text"][:24]}
                      for x in getattr(self, "guesses", [])[-40:] if not x.get("accepted") and x.get("round", self.round) == self.round][-5:]
                     if self.stage == "draw" and (p.spectator or p.id in solved or not hasattr(p.g, "score") or self.tries_left(p) <= 0) else None),
            # #844: seconds before I may chime in again after one ran out
            "chime_wait": max(0.0, round(getattr(self, "chime_cool", {}).get(p.id, 0) - self.now(), 2)) if self.stage == "draw" else 0,
            # #854: in a team race, my team's piece already moved on this picture
            "team_moved": bool(prog == "board" and self.s.get("team_race", False) and p.id not in solved
                               and any(getattr(q.g, "board_move_round", None) == self.round for q in self.team_members(p))),
            "chime": {"pid": self.chime["pid"], "left": max(0.0, self.chime["until"] - self.now()), "secs": self.chime.get("secs", self.chime["until"] - self.chime["at"])} if getattr(self, "chime", None) else None,
            "ready_in": max(0.0, self.t0 - now) if self.stage == "draw" else 0,
            "drawn": min(1.0, max(0.0, frac)) if self.stage == "draw" else 1.0, "secs": draw_secs, "grace": GRACE_SECS,
        }
        if prog == "board":
            out["board_race"] = {
                "color": (self.round - 1) % 4,
                "groups": BOARD_NAMES,
                "spaces": BOARD_SPACES,
                "catch_up": self.s.get("catch_up", False),
                "send_back": self.s.get("send_back", False),
                "team_race": self.s.get("team_race", False),
                "challenges": [c for c in getattr(self, "board_challenges", []) if c["round"] in (self.round, self.round + 1) and not c.get("resolved")],
                "color_orders": getattr(self, "color_orders", [list(range(4))] * 3) if self.s.get("color_bonus", False) else None,
                "special_spaces": {"safe": [3, 11] if self.s.get("safe_spaces", False) else [], "lucky": [4, 12] if self.s.get("lucky_spaces", False) else [], "mystery": [6, 14] if self.s.get("mystery_spaces", False) else []},
                "layouts": [self.board_layout(level) for level in range(1, self.board_levels() + 1)],
                # 🎲 the clock is the die: answering now moves you board_steps() of the time left over this window
                "move": {"window": draw_secs + GRACE_SECS, "least": help["min_steps"], "max": 6},
                "players": [{"id": q.id, "level": q.g.board_level, "colors": q.g.board_colors, "position": q.g.board_pos,
                             "last": getattr(q.g, "board_last", 0), "die": getattr(q.g, "board_die", getattr(q.g, "board_last", 0)), "bonus": getattr(q.g, "board_bonus", 0), "extra": getattr(q.g, "board_extra", None), "got": getattr(q.g, "board_got", None), "catch_up": getattr(q.g, "board_catch_up", False),
                             "team": getattr(q.g, "board_team", None) if self.s.get("team_race", False) else None, "order_progress": getattr(q.g, "board_order_progress", 0), "order_failed": getattr(q.g, "board_order_failed", False),
                             "sent_back": getattr(q.g, "board_sent_back_round", None) == self.round, "moved": getattr(q.g, "board_move_round", None) == self.round,
                             "landed": getattr(q.g, "board_landed", None) if getattr(q.g, "board_move_round", None) == self.round else None,
                             "score": getattr(q.g, "score", 0), "run": getattr(q.g, "run", 0)} for q in self.room.contenders()],
            }
            out["rounds"] = None
            if stage:
                mine = self.stage_of(p.g.board_level) if hasattr(p.g, "board_level") else stage
                if help.get("dots") and self.stage == "draw" and p.id not in solved:
                    # warm-up help: only where lines still to come meet or cross (worked out once per picture)
                    if getattr(self, "junction_round", None) != self.round:
                        pts = getattr(self, "stroke_points", None) or [stroke_points(path) for path in self.pic[3]]
                        self.junction_list, self.junction_round = junctions(pts), self.round
                        self._dots_cache = {}
                    dots_cache = getattr(self, "_dots_cache", None)
                    if dots_cache is None:
                        self._dots_cache = dots_cache = {}
                    if n not in dots_cache:
                        dots_cache[n] = junction_dots(self.junction_list, n)
                    out["dots"] = dots_cache[n]
                out["board_race"]["stage"] = {"picture": stage, "picture_name": STAGES[stage]["name"], "mine": mine,
                                              "name": STAGES[mine]["name"], "note": STAGES[mine]["note"]}
        if self.room.phase == "over":
            gallery = getattr(self, "gallery", [])  # saved games predate the gallery
            out["gallery"] = gallery
            out["highlights"] = self.match_highlights(gallery)
        return {"doodle": out}

    def match_highlights(self, gallery):
        """Post-game highlights for the gallery header: quickest draw, best streak, and most solved."""
        out = {}
        timed = [(e["fastest"]["secs"], e["fastest"]["frac"], e["fastest"]["pid"], e["answer"], e["round"])
                 for e in gallery if isinstance(e.get("fastest"), dict)]
        if timed:
            secs, frac, pid, ans, rnd = min(timed, key=lambda x: (x[0], x[1]))
            out["quickest"] = {"pid": pid, "answer": ans, "secs": secs, "pct": round(frac * 100), "round": rnd}
        contenders = [q for q in self.room.contenders() if hasattr(q.g, "got")]
        if contenders:
            best_streak = max(contenders, key=lambda q: getattr(q.g, "best_run", 0))
            if getattr(best_streak.g, "best_run", 0) >= 2:
                out["streak"] = {"pid": best_streak.id, "count": best_streak.g.best_run}
            top_solver = max(contenders, key=lambda q: (q.g.got, q.g.score))
            if top_solver.g.got >= 1:
                out["most"] = {"pid": top_solver.id, "count": top_solver.g.got, "total": len(gallery)}
        return out
