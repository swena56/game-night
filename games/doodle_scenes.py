"""Dynamic scene composition for Doodle Dash.

Instead of storing thousands of duplicated subject strokes on disk, `games/doodle_scenes.json`
stores compact scene bindings (`{answer: [scene_name | [scene_name, phrase], ...]}`), and
`LazyScenes` fits the base drawing into each scene's box + prop strokes on demand.
"""
from collections.abc import Mapping, Sequence
import math
import re

TOKEN = re.compile(r"[MLCQZ]|-?(?:\d+\.?\d*|\.\d+)")
ARGS = {"M": 2, "L": 2, "Q": 4, "C": 6, "Z": 0}


def _poly(*pts, close=False):
    d = "M" + " L".join(f"{x} {y}" for x, y in pts)
    return d + (" Z" if close else "")


def _ellipse(cx, cy, rx, ry):
    k = 0.5523
    return (f"M{cx + rx} {cy} C{cx + rx} {cy + ry * k} {cx + rx * k} {cy + ry} {cx} {cy + ry} "
            f"C{cx - rx * k} {cy + ry} {cx - rx} {cy + ry * k} {cx - rx} {cy} "
            f"C{cx - rx} {cy - ry * k} {cx - rx * k} {cy - ry} {cx} {cy - ry} "
            f"C{cx + rx * k} {cy - ry} {cx + rx} {cy - ry * k} {cx + rx} {cy} Z")


def _circle(cx, cy, r):
    return _ellipse(cx, cy, r, r)


def _rect(x, y, w, h):
    return _poly((x, y), (x + w, y), (x + w, y + h), (x, y + h), close=True)


def _arc(cx, cy, r, a0, a1, steps=12):
    pts = [(round(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / steps)), 1),
            round(cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / steps)), 1)) for i in range(steps + 1)]
    return _poly(*pts)


def pen_strokes(paths):
    """Split compound SVG paths at each M, matching games/doodle.py new_picture()."""
    return [part.strip() for path in paths for part in re.split(r"(?=M)", path) if part.strip()]


def _sample_points(path):
    """Fast point sampling of an absolute M/L/Q/C/Z stroke for bounding-box fitting."""
    tokens = TOKEN.findall(path)
    points, i, command, start = [], 0, None, None
    while i < len(tokens):
        if tokens[i] in "MLCQZ":
            command = tokens[i]; i += 1
            if command == "Z":
                points.append(start)
                continue
        count = ARGS[command]
        nums = [float(x) for x in tokens[i:i + count]]; i += count
        if command == "M":
            start = (nums[0], nums[1]); points.append(start); command = "L"; continue
        old, target = points[-1], (nums[-2], nums[-1])
        steps = 1 if command == "L" else 16
        for step in range(1, steps + 1):
            t = step / steps; u = 1 - t
            if command == "L":
                current = target
            elif command == "Q":
                current = (u*u*old[0] + 2*u*t*nums[0] + t*t*target[0],
                           u*u*old[1] + 2*u*t*nums[1] + t*t*target[1])
            else:
                current = (u**3*old[0] + 3*u*u*t*nums[0] + 3*u*t*t*nums[2] + t**3*target[0],
                           u**3*old[1] + 3*u*u*t*nums[1] + 3*u*t*t*nums[3] + t**3*target[1])
            points.append(current)
    return points


def transform(path, fn):
    """Map every coordinate pair of an absolute path through fn((x, y)) -> (x, y)."""
    out, tokens, i = [], TOKEN.findall(path), 0
    while i < len(tokens):
        cmd = tokens[i]; i += 1
        if cmd not in ARGS:
            raise ValueError(f"bad path command {cmd!r} in {path[:40]}")
        nums = [float(t) for t in tokens[i:i + ARGS[cmd]]]; i += ARGS[cmd]
        pts = [fn((nums[k], nums[k + 1])) for k in range(0, len(nums), 2)]
        out.append(cmd + " ".join(f"{x:g} {y:g}" for x, y in ((round(a, 1), round(b, 1)) for a, b in pts)))
    return " ".join(out)


def bbox(paths):
    pts = [p for s in pen_strokes(paths) for p in _sample_points(s)]
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    return min(xs), min(ys), max(xs), max(ys)


def fit(paths, box, align="center"):
    """Scale (preserving aspect) and position a drawing into box = (x0, y0, x1, y1)."""
    ax0, ay0, ax1, ay1 = bbox(paths)
    bx0, by0, bx1, by1 = box
    s = min((bx1 - bx0) / max(1e-6, ax1 - ax0), (by1 - by0) / max(1e-6, ay1 - ay0))
    w, h = (ax1 - ax0) * s, (ay1 - ay0) * s
    ox = bx0 + ((bx1 - bx0) - w) / 2
    oy = by1 - h if align == "bottom" else by0 + ((by1 - by0) - h) / 2
    return [transform(p, lambda q: (ox + (q[0] - ax0) * s, oy + (q[1] - ay0) * s)) for p in paths]


# -- scene prop templates (63 templates: box, align, prop strokes added after the subject) ----------------
WAVES = "M4 86 Q16 80 28 86 Q40 92 52 86 Q64 80 76 86 Q88 92 96 86"
GROUND = "M4 88 Q30 82 50 88 Q72 94 96 86"
CLOUD = "M20 22 Q20 11 32 13 Q38 4 50 8 Q60 2 68 11 Q81 10 80 22 Z"
TREE = [_rect(76, 58, 8, 34), _circle(80, 40, 17)]
ROCK = "M22 94 Q18 76 34 72 Q50 64 66 72 Q84 76 80 94 Z"
FENCE = "M4 94 L4 80 L9 75 L14 80 L14 94 L24 94 L24 80 L29 75 L34 80 L34 94 L66 94 L66 80 L71 75 L76 80 L76 94 L86 94 L86 80 L91 75 L96 80 L96 94"

SCENE_TEMPLATES = {
    # nature & weather
    "in the rain": ((20, 34, 80, 96), "center", [CLOUD, _poly((32, 27), (29, 33)), _poly((50, 27), (47, 33)), _poly((68, 27), (65, 33))]),
    "in snow": ((18, 16, 82, 86), "bottom", [GROUND, _circle(14, 14, 2), _circle(86, 22, 2), _circle(24, 40, 1.6)]),
    "in winter": ((16, 14, 84, 86), "bottom", [GROUND, _circle(10, 12, 2), _circle(90, 16, 2), _circle(88, 44, 1.6)]),
    "at sunset": ((10, 18, 66, 84), "bottom", [_poly((4, 84), (96, 84)), _arc(82, 84, 11, 180, 360)]),
    "at sunrise": ((34, 18, 90, 84), "bottom", [_poly((4, 84), (96, 84)), _arc(18, 84, 11, 180, 360), _poly((18, 69), (18, 63))]),
    "at night": ((16, 22, 78, 94), "center", ["M88 8 Q74 16 86 30 Q76 22 88 8 Z", _poly((70, 10), (72, 14), (76, 15), (72, 16), (70, 20), (68, 16), (64, 15), (68, 14), close=True)]),
    "beside a tree": ((6, 30, 64, 94), "bottom", TREE),
    "resting under a tree": ((8, 42, 68, 94), "bottom", ["M26 32 Q18 20 34 14 Q46 4 64 10 Q80 4 90 16 Q96 28 84 34 Q70 38 56 34 Q40 38 26 32 Z", "M80 34 Q82 64 78 94 L92 94 Q88 64 86 34"]),
    "crossing a stream": ((18, 12, 82, 82), "bottom", [WAVES, "M4 95 Q20 90 36 95 Q52 100 68 95 Q84 90 96 95"]),
    "beside a stream": ((14, 8, 86, 76), "bottom", [WAVES, "M4 95 Q20 90 36 95 Q52 100 68 95 Q84 90 96 95"]),
    "drinking water": ((16, 10, 84, 80), "bottom", [WAVES]),
    "beside a pond": ((10, 8, 70, 78), "bottom", [_ellipse(66, 87, 30, 8)]),
    "on a rock": ((22, 6, 78, 70), "bottom", [ROCK]),
    "beside a rock": ((6, 18, 66, 94), "bottom", ["M66 94 Q64 80 78 77 Q94 78 95 94 Z"]),
    "looking over a rock": ((24, 10, 76, 72), "center", [ROCK]),
    "standing on grass": ((14, 8, 86, 82), "bottom", [_poly((4, 90), (10, 84), (14, 90), (22, 82), (28, 90), (36, 84), (42, 90), (50, 82), (56, 90), (64, 84), (70, 90), (78, 82), (84, 90), (92, 84), (96, 90))]),
    "on a hill": ((26, 8, 74, 64), "bottom", ["M2 98 Q50 52 98 98"]),
    "in a pot": ((24, 6, 76, 62), "bottom", [_poly((30, 68), (70, 68), (64, 96), (36, 96), close=True), _rect(26, 62, 48, 6)]),
    "in a garden": ((18, 8, 82, 74), "bottom", [FENCE]),
    "with a garden": ((14, 6, 86, 74), "bottom", [FENCE]),
    "on a branch": ((24, 6, 80, 72), "bottom", ["M2 76 Q40 70 98 80", _poly((72, 77), (84, 66))]),
    "in a nest": ((24, 6, 76, 72), "bottom", ["M20 64 Q50 100 80 64", _poly((24, 70), (32, 80), (40, 70), (50, 82), (60, 70), (68, 80), (76, 70))]),
    "with a butterfly": ((6, 26, 72, 94), "center", ["M84 18 Q74 6 76 18 Q74 30 84 18 Q94 6 92 18 Q94 30 84 18"]),
    "under a rainbow": ((22, 40, 78, 94), "bottom", [_arc(50, 52, 42, 180, 360, 14), _arc(50, 52, 34, 180, 360, 14)]),
    "in a meadow": ((18, 8, 82, 78), "bottom", [GROUND, _circle(16, 82, 3), _circle(84, 80, 3)]),
    "on a cloud": ((24, 6, 76, 60), "bottom", ["M16 86 Q6 84 10 72 Q14 62 28 64 Q36 52 50 56 Q64 52 72 64 Q86 62 90 72 Q94 84 82 86 Z"]),
    "underwater": ((18, 18, 78, 82), "center", [WAVES, _circle(86, 24, 3), _circle(82, 38, 2)]),
    "at the beach": ((6, 26, 66, 84), "bottom", [WAVES, "M66 42 Q80 24 94 42 Z", _poly((80, 42), (80, 82))]),
    "beside a campfire": ((6, 22, 62, 90), "bottom", ["M78 82 Q66 72 72 58 Q78 66 80 50 Q86 64 90 58 Q94 74 78 82 Z", _poly((66, 88), (92, 82))]),
    "by a waterfall": ((4, 24, 60, 90), "bottom", ["M66 18 L94 18", "M72 18 Q70 54 72 86", "M84 18 Q82 54 84 86"]),
    "in space": ((16, 24, 78, 92), "center", [_circle(82, 18, 7), _ellipse(82, 18, 14, 3)]),
    "with stars": ((16, 24, 80, 94), "center", [_poly((16, 10), (18, 15), (23, 16), (18, 17), (16, 22), (14, 17), (9, 16), (14, 15), close=True), _poly((84, 12), (86, 16), (90, 17), (86, 18), (84, 22), (82, 18), (78, 17), (82, 16), close=True)]),
    # food
    "on a plate": ((24, 14, 76, 74), "bottom", ["M24 66 Q8 68 8 74 Q8 88 50 88 Q92 88 92 74 Q92 68 76 66", "M22 79 Q50 85 78 79"]),
    "on a dessert plate": ((26, 14, 74, 74), "bottom", ["M26 67 Q14 69 14 75 Q14 87 50 87 Q86 87 86 75 Q86 69 74 67"]),
    "in a bowl": ((24, 10, 76, 58), "bottom", ["M12 58 L88 58 Q86 94 50 94 Q14 94 12 58 Z"]),
    "on a tray": ((20, 18, 80, 80), "bottom", [_poly((8, 80), (92, 80), (86, 90), (14, 90), close=True)]),
    "on a cutting board": ((16, 16, 74, 74), "bottom", [_poly((6, 74), (80, 74), (80, 94), (6, 94), close=True), _poly((80, 80), (94, 80), (94, 88), (80, 88))]),
    "in a lunchbox": ((24, 40, 76, 86), "center", [_rect(16, 36, 68, 56), "M38 36 Q50 22 62 36"]),
    "in a takeout box": ((24, 8, 76, 50), "bottom", [_poly((18, 50), (82, 50), (74, 94), (26, 94), close=True), _poly((18, 50), (10, 36)), _poly((82, 50), (90, 36))]),
    "in a gift box": ((24, 4, 76, 50), "bottom", [_rect(22, 58, 56, 36), _rect(18, 50, 64, 9), _poly((50, 50), (50, 94))]),
    "in a grocery bag": ((24, 6, 76, 50), "bottom", [_poly((20, 50), (80, 50), (75, 95), (25, 95), close=True), _poly((28, 60), (36, 66), (44, 60), (52, 66), (60, 60), (68, 66), (74, 60))]),
    "with a fork": ((4, 18, 70, 90), "center", ["M80 20 L80 34 Q86 42 92 34 L92 20", _poly((86, 38), (86, 94))]),
    "beside a knife": ((4, 18, 70, 90), "center", ["M86 10 Q96 36 90 58 L84 58 Z", _rect(83, 58, 8, 34)]),
    "with a drink": ((4, 24, 66, 92), "bottom", [_poly((72, 40), (92, 40), (89, 92), (75, 92), close=True), _poly((86, 40), (92, 22))]),
    "beside a cup of tea": ((4, 22, 64, 92), "bottom", ["M68 62 L92 62 Q92 90 80 90 Q68 90 68 62 Z", "M92 68 Q100 70 92 80", "M78 54 Q72 46 80 40 Q86 34 80 28"]),
    "on a picnic blanket": ((24, 8, 76, 66), "bottom", [_poly((6, 92), (20, 68), (80, 68), (94, 92), close=True), _poly((14, 80), (86, 80)), _poly((50, 68), (50, 92))]),
    "in a basket": ((26, 8, 74, 58), "bottom", [_poly((18, 56), (82, 56), (74, 92), (26, 92), close=True), "M26 56 Q50 28 74 56", _poly((22, 74), (78, 74))]),
    "on a wooden table": ((22, 8, 78, 66), "bottom", [_rect(8, 66, 84, 8), _poly((18, 74), (18, 94)), _poly((82, 74), (82, 94))]),
    # places & travel
    "with a flag": ((6, 26, 76, 94), "bottom", ["M88 94 L88 10 L66 18 L88 26"]),
    "with a signpost": ((4, 26, 70, 94), "bottom", ["M84 94 L84 20", _poly((70, 20), (94, 20), (99, 26), (94, 32), (70, 32), close=True)]),
    "beside a road": ((14, 6, 86, 72), "bottom", [_poly((2, 78), (98, 78)), _poly((2, 96), (98, 96))]),
    "with balloons": ((6, 28, 68, 94), "bottom", [_ellipse(82, 24, 9, 12), "M82 36 Q78 54 84 74"]),
    # things & display
    "on a shelf": ((22, 10, 78, 76), "bottom", [_rect(6, 76, 88, 6), _poly((20, 82), (20, 94)), _poly((80, 82), (80, 94))]),
    "in a display case": ((26, 26, 74, 84), "bottom", [_rect(16, 16, 68, 70), _poly((8, 90), (92, 90))]),
    "with a price tag": ((6, 26, 72, 94), "center", [_poly((72, 8), (94, 8), (94, 26), (72, 26), (64, 17), close=True), _circle(71, 17, 1.8)]),
    "beside a ruler": ((18, 6, 82, 72), "bottom", [_rect(6, 80, 88, 12), "M16 80 L16 86 L16 80 L28 80 L28 84 L28 80 L40 80 L40 86 L40 80 L52 80 L52 84 L52 80 L64 80 L64 86 L64 80 L76 80 L76 84 L76 80 L88 80 L88 86"]),
    "under a spotlight": ((24, 24, 76, 86), "bottom", ["M10 90 L38 14 L38 6 L62 6 L62 14 L38 14 L62 14 L90 90", "M10 90 Q50 97 90 90"]),
    "on a stage": ((22, 14, 78, 76), "bottom", [_poly((6, 76), (94, 76), (98, 92), (2, 92), close=True), "M6 8 Q20 34 6 60", "M94 8 Q80 34 94 60"]),
    "in a shop window": ((24, 28, 76, 84), "bottom", [_rect(12, 24, 76, 64), "M10 24 L90 24 L86 14 L14 14 Z"]),
    "on a desk": ((16, 12, 72, 70), "bottom", [_rect(8, 70, 84, 7), _rect(64, 77, 22, 16), _poly((16, 77), (16, 93))]),
    "in a frame": ((22, 22, 78, 78), "center", [_rect(10, 14, 80, 76), _rect(16, 20, 68, 64), _poly((38, 14), (50, 6), (62, 14))]),
    "on a pedestal": ((24, 6, 76, 64), "bottom", [_rect(26, 64, 48, 8), _rect(32, 72, 36, 22)]),
}


_SCENE_STOPWORDS = frozenset({"in", "on", "at", "a", "an", "the", "with", "beside", "by", "under", "over", "of", "resting", "crossing", "drinking", "looking", "standing"})
_HAS_BOWL = frozenset({
    "bowl", "bread pudding", "cereal", "curry", "fried rice", "fruit basket", "hummus",
    "macaroni and cheese", "noodles", "oatmeal", "popcorn", "ramen", "rice pudding",
    "salad", "soup", "spaghetti", "stew", "sundae",
})
_HAS_PLATE = frozenset({
    "banana split", "enchilada", "falafel", "fish sticks", "flan", "meatballs", "meatloaf",
    "omelet", "paella", "pancake", "pie", "plate", "pork chop", "pot pie", "quiche",
    "roast chicken", "scrambled eggs", "shepherds pie", "steak", "waffle",
})
_HAS_DRINK = frozenset({
    "apple juice", "cappuccino", "chocolate milk", "espresso", "glass", "grape juice",
    "hot chocolate", "lemonade", "milkshake", "mug", "orange juice", "smoothie", "soda",
})
_ANIMAL_ONLY_SCENES = frozenset({
    "drinking water", "crossing a stream", "resting under a tree", "looking over a rock",
    "standing on grass", "in a nest",
})
_TABLETOP_SCENES = frozenset({
    "on a shelf", "on a desk", "on a wooden table", "in a display case", "in a shop window",
    "in a gift box", "beside a ruler", "on a tray", "in a lunchbox",
})
_LARGE_OR_FIXED_THINGS = frozenset({
    "air conditioner", "armchair", "banister", "barbecue grill", "bathtub", "bed", "bench",
    "blanket", "bookshelf", "bunk bed", "cabinet", "chair", "chimney", "cradle", "crib",
    "curtain", "desk", "diving board", "door", "dresser", "dryer", "exercise bike", "fence",
    "fireplace", "freezer", "gate", "hammock", "ironing board", "ladder", "organ", "oven",
    "piano", "pinball machine", "popcorn machine", "refrigerator", "rug", "shower", "sink",
    "toilet", "treadmill", "vending machine", "washing machine", "wheelchair", "window",
    "window blinds",
})
_INDOOR_OR_ANATOMY = frozenset({
    "bone", "brain", "bowling alley", "dentist office", "ear", "elevator", "escalator",
    "eye", "foot", "footprint", "hand", "heart", "ice rink", "skull", "tooth",
    "vending machine",
})
_OUTDOOR_WEATHER_SCENES = frozenset({
    "in the rain", "in snow", "in winter", "at sunset", "at sunrise", "at night",
    "under a rainbow", "with a flag", "beside a road", "with a signpost", "with a garden",
})


def scene_allowed(answer, category, aliases, scene_name, phrase=None):
    """Return False when a scene prop would be self-referential, double-nested, or physically nonsensical."""
    if scene_name not in SCENE_TEMPLATES:
        return False
    ans = (answer or "").strip().lower()
    scene_words = {w for w in re.findall(r"[a-z]+", scene_name.lower()) if w not in _SCENE_STOPWORDS}
    ans_words = {w for w in re.findall(r"[a-z]+", ans)}
    # Block self-referential pairings ("desk on a desk", "ruler beside a ruler", "bookshelf on a shelf", "cloud in the rain").
    if scene_words & ans_words:
        return False
    if any(sw in ans for sw in scene_words if len(sw) >= 4):
        return False
    if ans == "cloud" and scene_name in ("in the rain", "under a rainbow", "on a cloud"):
        return False
    if ans in _HAS_BOWL and scene_name in ("in a bowl", "in a takeout box"):
        return False
    if ans in _HAS_PLATE and scene_name in ("on a plate", "on a dessert plate", "on a tray"):
        return False
    if ans in _HAS_DRINK and scene_name in ("with a drink", "beside a cup of tea", "in a bowl"):
        return False
    if scene_name in _ANIMAL_ONLY_SCENES and category != "Animal":
        return False
    if scene_name in _TABLETOP_SCENES and (category in ("Place", "Vehicle") or ans in _LARGE_OR_FIXED_THINGS):
        return False
    if scene_name in _OUTDOOR_WEATHER_SCENES and (ans in _INDOOR_OR_ANATOMY or category == "Sport"):
        return False
    if phrase and category == "Sport" and phrase.lower().startswith("gym "):
        return False
    return True


def compose_scene(base_strokes, scene_name):
    """Fit base_strokes into SCENE_TEMPLATES[scene_name] and append prop strokes."""
    box, align, props = SCENE_TEMPLATES[scene_name]
    return fit(base_strokes, box, align) + list(props)


def compose_scene_parts(base_strokes, scene_name):
    """Return (strokes, prop_start) where prop_start is the pen-stroke index at which prop strokes begin."""
    box, align, props = SCENE_TEMPLATES[scene_name]
    fitted = fit(base_strokes, box, align)
    return fitted + list(props), len(pen_strokes(fitted))


class _LazyVariantList(Sequence):
    """List-like view of a drawing's scenes whose SVG strokes are composed on demand."""
    __slots__ = ("_answer", "_base", "_specs", "_cache")

    def __init__(self, answer, base_strokes, specs):
        self._answer = answer
        self._base = base_strokes
        self._specs = specs
        self._cache = {}

    def __len__(self):
        return len(self._specs)

    def __getitem__(self, index):
        if isinstance(index, slice):
            return [self[i] for i in range(*index.indices(len(self._specs)))]
        if index < 0:
            index += len(self._specs)
        if index < 0 or index >= len(self._specs):
            raise IndexError(index)
        hit = self._cache.get(index)
        if hit is not None:
            return hit
        spec = self._specs[index]
        if isinstance(spec, dict) and "strokes" in spec:
            out = spec
        elif isinstance(spec, dict):
            sc = spec["scene"]
            strokes, prop_start = compose_scene_parts(self._base, sc)
            out = {"phrase": spec.get("phrase") or f"{self._answer} {sc}", "scene": sc, "strokes": strokes, "prop_start": prop_start}
        elif isinstance(spec, list):
            sc, phrase = spec[0], spec[1]
            strokes, prop_start = compose_scene_parts(self._base, sc)
            out = {"phrase": phrase, "scene": sc, "strokes": strokes, "prop_start": prop_start}
        else:
            sc = spec
            strokes, prop_start = compose_scene_parts(self._base, sc)
            out = {"phrase": f"{self._answer} {sc}", "scene": sc, "strokes": strokes, "prop_start": prop_start}
        self._cache[index] = out
        return out


class LazyScenes(Mapping):
    """Mapping `{answer: [variant, ...]}` that composes scene strokes lazily from compact JSON."""

    def __init__(self, raw, drawings):
        self._raw = raw
        self._by_answer = {d[0]: d[3] for d in drawings}
        self._lists = {}

    def __getitem__(self, key):
        lst = self._lists.get(key)
        if lst is None:
            specs = self._raw[key]
            base = self._by_answer.get(key)
            if base is None:
                raise KeyError(key)
            lst = self._lists[key] = _LazyVariantList(key, base, specs)
        return lst

    def __iter__(self):
        return iter(self._raw)

    def __len__(self):
        return len(self._raw)

    def __contains__(self, key):
        return key in self._raw
