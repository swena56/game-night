"""Doodle Dash drawing generator. Turns a word list (like doodle_8000_words.json: {"Nature": [...], "Food": [...],
"Places & Travel": [...], "Things": [...]}) into drawings in the exact form the game already plays:

    (answer, category, aliases, [svg path, ...])   on a 100×100 canvas, absolute M/L/C/Q/Z only

The server splits every path at each "M" into separate pen strokes, samples them with stroke_points(), times them
by stroke_length() (at least 0.7 s each) and reveals them point by point with partial_stroke(). Everything written
here is checked with those same functions, so a file that passes `check` plays without code changes.

  python3 tools/doodle_gen.py scenes WORDS.json      phrases like "cat in the rain" → an existing drawing, moved
                                                      into place, plus prop strokes  → games/doodle_scenes.json
  python3 tools/doodle_gen.py todo WORDS.json [OUT]  base nouns with no drawing yet, by group (the authoring queue)
  python3 tools/doodle_gen.py add NEW.json|NEW.py    validate new drawings (list of [answer, category, aliases,
                                                      strokes], or a .py batch using the doodle_art helpers)
                                                      and append them                → games/doodle_extra.json
  python3 tools/doodle_gen.py check                  validate both generated files (the tests run this too)
  python3 tools/doodle_gen.py sheet OUT.png [WHAT]   contact sheet for review: WHAT = scenes (one per scene type,
                                                      default), extra, a batch file, or text to match

games/doodle_extra.json is append-only: saved games remember pictures by their place in DRAWINGS.
"""
import json
import math
import os
import re
import sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
sys.path.insert(0, ROOT)
from games.doodle_art import DRAWINGS, BASE_COUNT, arc, circle, ellipse, poly, rect  # noqa: E402
from games.doodle import norm, stroke_length, stroke_points  # noqa: E402

SCENES_FILE = os.path.join(ROOT, "games", "doodle_scenes.json")
EXTRA_FILE = os.path.join(ROOT, "games", "doodle_extra.json")
GROUP_CATEGORY = {"Nature": "Nature", "Food": "Food", "Places & Travel": "Place", "Things": "Thing"}
MAX_STROKES = 16       # pen strokes after splitting at M; each takes at least 0.7 s of the drawing clock
MIN_STROKE_LEN = 0.5   # shorter marks don't show
CANVAS = (-4, 104)     # the paper's viewBox
TOKEN = re.compile(r"[MLCQZ]|-?(?:\d+\.?\d*|\.\d+)")
ARGS = {"M": 2, "L": 2, "Q": 4, "C": 6, "Z": 0}


# -- paths ------------------------------------------------------------------------------------------------

def pen_strokes(paths):
    """The strokes exactly as the server reveals them (new_picture splits compound paths at each M)."""
    return [part.strip() for path in paths for part in re.split(r"(?=M)", path) if part.strip()]


def transform(path, fn):
    """Map every coordinate pair of an absolute path through fn((x, y)) → (x, y)."""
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
    pts = [p for s in pen_strokes(paths) for p in stroke_points(s)]
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    return min(xs), min(ys), max(xs), max(ys)


def fit(paths, box, align="center"):
    """Scale (keeping the aspect) and move a drawing into box = (x0, y0, x1, y1); 'bottom' sits it on the box floor."""
    ax0, ay0, ax1, ay1 = bbox(paths)
    bx0, by0, bx1, by1 = box
    s = min((bx1 - bx0) / max(1e-6, ax1 - ax0), (by1 - by0) / max(1e-6, ay1 - ay0))
    w, h = (ax1 - ax0) * s, (ay1 - ay0) * s
    ox = bx0 + ((bx1 - bx0) - w) / 2
    oy = by1 - h if align == "bottom" else by0 + ((by1 - by0) - h) / 2
    return [transform(p, lambda q: (ox + (q[0] - ax0) * s, oy + (q[1] - ay0) * s)) for p in paths]


def problems(entry):
    """Why a drawing can't be played, or [] when it can."""
    answer, category, aliases, paths = entry
    errs = []
    if not isinstance(answer, str) or not answer.strip():
        errs.append("no answer")
    if not isinstance(category, str) or not category:
        errs.append("no category")
    if not isinstance(aliases, list) or not all(isinstance(a, str) for a in aliases):
        errs.append("aliases must be a list of strings")
    if not paths:
        return errs + ["no strokes"]
    for path in paths:
        bad = set(re.findall(r"[A-Za-z]", path)) - set("MLCQZ")
        if bad:
            errs.append(f"only absolute M L C Q Z allowed, found {''.join(sorted(bad))}")
    if errs:
        return errs
    strokes = pen_strokes(paths)
    if len(strokes) > MAX_STROKES:
        errs.append(f"{len(strokes)} pen strokes (max {MAX_STROKES})")
    for s in strokes:
        try:
            pts = stroke_points(s)
        except Exception as e:  # noqa: BLE001 - malformed numbers
            errs.append(f"unreadable stroke {s[:30]}: {e}"); continue
        if len(pts) < 2 or stroke_length(s) < MIN_STROKE_LEN:
            errs.append(f"stroke too short: {s[:30]}")
        if any(not (CANVAS[0] <= c <= CANVAS[1]) for p in pts for c in p):
            errs.append(f"off the canvas: {s[:30]}")
    return errs


# -- scenes: a phrase from the list = an existing drawing + a few prop strokes ------------------------------
# box: where the subject goes; props: strokes added after the subject (it stays the main clue, so it draws
# first). Each prop path is one continuous pen line where possible: every M costs a 0.7 s stroke.
WAVES = "M4 86 Q16 80 28 86 Q40 92 52 86 Q64 80 76 86 Q88 92 96 86"
GROUND = "M4 88 Q30 82 50 88 Q72 94 96 86"
CLOUD = "M20 22 Q20 11 32 13 Q38 4 50 8 Q60 2 68 11 Q81 10 80 22 Z"
TREE = [rect(76, 58, 8, 34), circle(80, 40, 17)]
ROCK = "M22 94 Q18 76 34 72 Q50 64 66 72 Q84 76 80 94 Z"
FENCE = "M4 94 L4 80 L9 75 L14 80 L14 94 L24 94 L24 80 L29 75 L34 80 L34 94 L66 94 L66 80 L71 75 L76 80 L76 94 L86 94 L86 80 L91 75 L96 80 L96 94"
SCENES = {
    # nature
    "in the rain": ((20, 34, 80, 96), "center", [CLOUD, poly((32, 27), (29, 33)), poly((50, 27), (47, 33)), poly((68, 27), (65, 33))]),
    "in snow": ((18, 16, 82, 86), "bottom", [GROUND, circle(14, 14, 2), circle(86, 22, 2), circle(24, 40, 1.6)]),
    "in winter": ((16, 14, 84, 86), "bottom", [GROUND, circle(10, 12, 2), circle(90, 16, 2), circle(88, 44, 1.6)]),
    "at sunset": ((20, 18, 80, 84), "bottom", [poly((4, 84), (96, 84)), arc(80, 84, 12, 180, 360)]),
    "at sunrise": ((20, 18, 80, 84), "bottom", [poly((4, 84), (96, 84)), arc(20, 84, 12, 180, 360), poly((20, 66), (20, 60))]),
    "at night": ((16, 22, 78, 94), "center", ["M88 8 Q74 16 86 30 Q76 22 88 8 Z", poly((70, 10), (72, 14), (76, 15), (72, 16), (70, 20), (68, 16), (64, 15), (68, 14), close=True)]),
    "beside a tree": ((6, 30, 64, 94), "bottom", TREE),
    "resting under a tree": ((24, 62, 76, 94), "bottom", [ellipse(50, 26, 36, 20), rect(46, 46, 8, 14)]),
    "crossing a stream": ((18, 12, 82, 82), "bottom", [WAVES, "M4 95 Q20 90 36 95 Q52 100 68 95 Q84 90 96 95"]),
    "beside a stream": ((14, 8, 86, 76), "bottom", [WAVES, "M4 95 Q20 90 36 95 Q52 100 68 95 Q84 90 96 95"]),
    "drinking water": ((16, 10, 84, 80), "bottom", [WAVES]),
    "beside a pond": ((10, 8, 70, 78), "bottom", [ellipse(66, 87, 30, 8)]),
    "on a rock": ((22, 6, 78, 70), "bottom", [ROCK]),
    "beside a rock": ((6, 18, 66, 94), "bottom", ["M66 94 Q64 80 78 77 Q94 78 95 94 Z"]),
    "looking over a rock": ((24, 10, 76, 72), "center", [ROCK]),
    "standing on grass": ((14, 8, 86, 86), "bottom", [poly((4, 90), (10, 84), (14, 90), (22, 82), (28, 90), (36, 84), (42, 90), (50, 82), (56, 90), (64, 84), (70, 90), (78, 82), (84, 90), (92, 84), (96, 90))]),
    "on a hill": ((26, 8, 74, 64), "bottom", ["M2 98 Q50 52 98 98"]),
    "in a pot": ((26, 6, 74, 66), "bottom", [poly((30, 66), (70, 66), (64, 96), (36, 96), close=True), rect(27, 62, 46, 6)]),
    "in a garden": ((18, 8, 82, 74), "bottom", [FENCE]),
    "with a garden": ((14, 6, 86, 74), "bottom", [FENCE]),
    "on a branch": ((24, 6, 80, 72), "bottom", ["M2 76 Q40 70 98 80", poly((72, 77), (84, 66))]),
    "in a nest": ((24, 6, 76, 72), "bottom", ["M20 64 Q50 100 80 64", poly((24, 70), (32, 80), (40, 70), (50, 82), (60, 70), (68, 80), (76, 70))]),
    "with a butterfly": ((6, 26, 72, 94), "center", ["M84 18 Q74 6 76 18 Q74 30 84 18 Q94 6 92 18 Q94 30 84 18"]),
    # food
    "on a plate": ((26, 18, 74, 74), "bottom", [ellipse(50, 74, 42, 13), ellipse(50, 74, 29, 8)]),
    "on a dessert plate": ((30, 22, 70, 74), "bottom", [ellipse(50, 74, 34, 11)]),
    "in a bowl": ((26, 14, 74, 62), "bottom", ["M12 58 L88 58 Q86 94 50 94 Q14 94 12 58 Z"]),
    "on a tray": ((20, 18, 80, 80), "bottom", [poly((8, 80), (92, 80), (86, 90), (14, 90), close=True)]),
    "on a cutting board": ((16, 16, 74, 74), "bottom", [poly((6, 74), (80, 74), (80, 94), (6, 94), close=True), poly((80, 80), (94, 80), (94, 88), (80, 88))]),
    "in a lunchbox": ((24, 40, 76, 86), "center", [rect(16, 36, 68, 56), "M38 36 Q50 22 62 36"]),
    "in a takeout box": ((28, 14, 72, 54), "bottom", [poly((18, 50), (82, 50), (74, 94), (26, 94), close=True), poly((18, 50), (10, 36)), poly((82, 50), (90, 36))]),
    "in a gift box": ((28, 6, 72, 50), "bottom", [rect(22, 58, 56, 36), rect(18, 50, 64, 9), poly((50, 50), (50, 94))]),
    "in a grocery bag": ((26, 6, 74, 54), "bottom", [poly((20, 48), (80, 48), (75, 95), (25, 95), close=True), "M34 48 Q34 36 42 36 Q50 36 50 48"]),
    "with a fork": ((4, 18, 70, 90), "center", ["M80 20 L80 34 Q86 42 92 34 L92 20", poly((86, 38), (86, 94))]),
    "beside a knife": ((4, 18, 70, 90), "center", ["M86 10 Q96 36 90 58 L84 58 Z", rect(83, 58, 8, 34)]),
    "with a drink": ((4, 24, 66, 92), "bottom", [poly((72, 40), (92, 40), (89, 92), (75, 92), close=True), poly((86, 40), (92, 22))]),
    "beside a cup of tea": ((4, 22, 64, 92), "bottom", ["M68 62 L92 62 Q92 90 80 90 Q68 90 68 62 Z", "M92 68 Q100 70 92 80", "M78 54 Q72 46 80 40 Q86 34 80 28"]),
    # places
    "with a flag": ((6, 26, 76, 94), "bottom", ["M88 94 L88 10 L66 18 L88 26"]),
    "with a signpost": ((4, 26, 70, 94), "bottom", ["M84 94 L84 20", poly((70, 20), (94, 20), (99, 26), (94, 32), (70, 32), close=True)]),
    "beside a road": ((14, 6, 86, 72), "bottom", [poly((2, 78), (98, 78)), poly((2, 96), (98, 96))]),
    # things
    "on a shelf": ((22, 10, 78, 76), "bottom", [rect(6, 76, 88, 6), poly((20, 82), (20, 94)), poly((80, 82), (80, 94))]),
    "in a display case": ((26, 26, 74, 84), "bottom", [rect(16, 16, 68, 70), poly((8, 90), (92, 90))]),
    "with a price tag": ((6, 26, 72, 94), "center", [poly((72, 8), (94, 8), (94, 26), (72, 26), (64, 17), close=True), circle(71, 17, 1.8)]),
    "beside a ruler": ((18, 6, 82, 72), "bottom", [rect(6, 80, 88, 12), "M16 80 L16 86 L16 80 L28 80 L28 84 L28 80 L40 80 L40 86 L40 80 L52 80 L52 84 L52 80 L64 80 L64 86 L64 80 L76 80 L76 84 L76 80 L88 80 L88 86"]),
}


def drawn_names():
    """norm(name) → the drawing it names (answers and aliases)."""
    names = {}
    for d in DRAWINGS:
        for n in (d[0], *d[2]):
            names.setdefault(norm(n), d)
    return names


def load_words(path):
    with open(path) as f:
        data = json.load(f)
    if not isinstance(data, dict) or not all(isinstance(v, list) for v in data.values()):
        raise SystemExit("word list must be {group: [words]}")
    return {g: [w.strip().lower() for w in ws if isinstance(w, str) and w.strip()] for g, ws in data.items()}


def make_scenes(words):
    names = drawn_names()
    out, skipped = {}, {}
    suffixes = sorted(SCENES, key=len, reverse=True)
    for group, ws in words.items():
        for w in ws:
            scene = next((s for s in suffixes if w.endswith(" " + s)), None)
            if not scene:
                continue
            base = names.get(norm(w[:-len(scene) - 1]))
            if not base:
                skipped[scene] = skipped.get(scene, 0) + 1
                continue
            box, align, props = SCENES[scene]
            strokes = fit(base[3], box, align) + list(props)
            entry = [base[0], base[1], [w], strokes]
            errs = problems(entry)
            if errs:
                print(f"  skip {w!r}: {errs[0]}"); continue
            variants = out.setdefault(base[0], [])
            same = next((v for v in variants if v["scene"] == scene), None)  # one look per scene (aliases repeat it)
            if not same:
                variants.append({"phrase": w, "scene": scene, "strokes": strokes})
            elif norm(w) == norm(f"{base[0]} {scene}"):
                same["phrase"] = w  # name it after the answer itself, not an alias
    return out, skipped


def bases(words):
    """Base nouns: single words, and phrases that start or end three or more other entries (\"polar bear\")."""
    out = {}
    for group, ws in words.items():
        seen, uses = set(ws), {}
        for w in ws:
            parts = w.split()
            for k in range(1, len(parts)):
                for cand in {" ".join(parts[:k]), " ".join(parts[-k:])}:
                    if cand in seen:
                        uses[cand] = uses.get(cand, 0) + 1
        found = {w for w in ws if " " not in w} | {w for w, n in uses.items() if n >= 3}
        # the list's templates ("X at night", "sleeping X"): word endings/beginnings shared by 10+ bases
        tails, heads = {}, {}
        for w in ws:
            for b in found:
                if w.startswith(b + " "):
                    tails[w[len(b) + 1:]] = tails.get(w[len(b) + 1:], 0) + 1
                if w.endswith(" " + b):
                    heads[w[:-len(b) - 1]] = heads.get(w[:-len(b) - 1], 0) + 1
        tails = {t for t, n in tails.items() if n >= 10}
        heads = {h for h, n in heads.items() if n >= 10}
        templated = {w for w in found for t in tails if w.endswith(" " + t) and w[:-len(t) - 1] in found}
        templated |= {w for w in found for h in heads if w.startswith(h + " ") and w[len(h) + 1:] in found}
        out[group] = sorted(found - templated)
    return out


# -- commands ---------------------------------------------------------------------------------------------

def cmd_scenes(path):
    out, skipped = make_scenes(load_words(path))
    with open(SCENES_FILE, "w") as f:
        json.dump(out, f, separators=(",", ":"), sort_keys=True)
        f.write("\n")
    n = sum(len(v) for v in out.values())
    print(f"wrote {n} scenes for {len(out)} drawings → {os.path.relpath(SCENES_FILE, ROOT)}")
    if skipped:
        print("phrases whose subject has no drawing yet (add it, then rerun):",
              ", ".join(f"{k} ×{v}" for k, v in sorted(skipped.items(), key=lambda kv: -kv[1])[:8]))


def cmd_todo(path, out_path=None):
    names = drawn_names()
    todo = {g: [{"answer": w, "category": GROUP_CATEGORY.get(g, "Thing")} for w in ws if norm(w) not in names]
            for g, ws in bases(load_words(path)).items()}
    out_path = out_path or os.path.join(ROOT, "data", "doodle_todo.json")
    with open(out_path, "w") as f:
        json.dump(todo, f, indent=1)
    print(f"{sum(map(len, todo.values()))} nouns to draw → {out_path}: " + ", ".join(f"{g} {len(v)}" for g, v in todo.items()))


def read_extra():
    if not os.path.exists(EXTRA_FILE):
        return []
    with open(EXTRA_FILE) as f:
        return json.load(f)


def read_batch(path):
    """A batch is JSON, or a .py file that sets NEW = [(answer, category, aliases, [paths]), ...] using the same
    helpers as doodle_art.py (poly, circle, ellipse, arc, rect, multi, rays), which is far easier to draw with."""
    if not path.endswith(".py"):
        with open(path) as f:
            return json.load(f)
    import games.doodle_art as art
    scope = {k: getattr(art, k) for k in ("poly", "circle", "ellipse", "arc", "rect", "multi", "rays")}
    scope["math"] = math
    with open(path) as f:
        exec(compile(f.read(), path, "exec"), scope)  # our own batch files under tools/doodle_batches/
    return [list(e) for e in scope["NEW"]]


def cmd_add(path):
    new = read_batch(path)
    extra, names = read_extra(), drawn_names()
    added = 0
    for entry in new:
        if isinstance(entry, dict):
            entry = [entry.get("answer"), entry.get("category"), entry.get("aliases", []), entry.get("strokes", [])]
        entry = [entry[0].strip().lower() if isinstance(entry[0], str) else entry[0], *entry[1:]]
        errs = problems(entry)
        clash = [n for n in (entry[0], *entry[2]) if isinstance(n, str) and norm(n) in names]
        if clash:
            errs.append(f"already a picture's name: {', '.join(clash)}")
        if errs:
            print(f"  reject {entry[0]!r}: {'; '.join(errs)}"); continue
        entry[3] = [transform(p, lambda q: q) for p in entry[3]]  # tidy numbers, same shape
        extra.append(entry)
        for n in (entry[0], *entry[2]):
            names[norm(n)] = entry
        added += 1
    with open(EXTRA_FILE, "w") as f:
        json.dump(extra, f, indent=0, separators=(",", ":"))
        f.write("\n")
    print(f"added {added} of {len(new)} → {os.path.relpath(EXTRA_FILE, ROOT)} ({len(extra)} in all)")


def cmd_check():
    errs = []
    for i, d in enumerate(DRAWINGS[BASE_COUNT:]):
        errs += [f"extra #{i} {d[0]}: {e}" for e in problems(list(d))]
    seen = {}
    for d in DRAWINGS:
        for n in {norm(x) for x in (d[0], *d[2])}:
            if n in seen and seen[n] is not d and (DRAWINGS.index(d) >= BASE_COUNT):
                errs.append(f"name {n!r} used by {seen[n][0]} and {d[0]}")
            seen.setdefault(n, d)
    from games.doodle_art import SCENES as LOADED
    answers = {d[0] for d in DRAWINGS}
    for answer, variants in LOADED.items():
        if answer not in answers:
            errs.append(f"scene for unknown drawing {answer!r}")
        for v in variants:
            errs += [f"scene {v['phrase']!r}: {e}" for e in problems([answer, "x", [v["phrase"]], v["strokes"]])]
    for e in errs:
        print(" ", e)
    print(f"{'FAIL' if errs else 'ok'}: {len(DRAWINGS) - BASE_COUNT} extra drawings, "
          f"{sum(len(v) for v in LOADED.values())} scenes")
    from games.doodle_art import TIERS  # board-race difficulty split (games/doodle_art.py _tiers / TIER_OVERRIDES)
    print("   tiers: " + ", ".join(f"{t} {TIERS.count(t)}" for t in (1, 2, 3)) + "  (1 easy … 3 hard)")
    return not errs


def cmd_sheet(out, what="scenes"):
    """Up to 48 labelled drawings on one PNG, the way the paper shows them (needs Pillow)."""
    from PIL import Image, ImageDraw
    from games.doodle_art import SCENES as LOADED
    items = []
    if what == "scenes":
        by_scene = {}
        for answer, looks in sorted(LOADED.items()):
            for v in looks:
                by_scene.setdefault(v["scene"], (v["phrase"], v["strokes"]))
        items = list(by_scene.values())
    elif what.endswith((".py", ".json")):
        items = [(e[0], e[3]) for e in read_batch(what)]
    elif what == "extra":
        items = [(d[0], d[3]) for d in DRAWINGS[BASE_COUNT:]]
    else:
        items = [(v["phrase"], v["strokes"]) for looks in LOADED.values() for v in looks if what in v["phrase"]]
        items += [(d[0], d[3]) for d in DRAWINGS if what in d[0]]
    items = items[:48]
    cell, cols = 190, 8
    rows = max(1, (len(items) + cols - 1) // cols)
    img = Image.new("RGB", (cols * cell, rows * cell), "#fffdf6")
    g = ImageDraw.Draw(img)
    for n, (label, paths) in enumerate(items):
        ox, oy, sc = (n % cols) * cell, (n // cols) * cell, (cell - 30) / 108
        g.rectangle([ox, oy, ox + cell - 1, oy + cell - 1], outline="#d8cdb4")
        for k, stroke in enumerate(pen_strokes(paths)):
            pts = [(ox + 10 + (x + 4) * sc, oy + 4 + (y + 4) * sc) for x, y in stroke_points(stroke)]
            g.line(pts, fill="#1d4ed8", width=3, joint="curve")
        g.text((ox + 6, oy + cell - 16), label[:30], fill="#3c2a46")
    img.save(out)
    print(f"{len(items)} drawings → {out}")


if __name__ == "__main__":
    args = sys.argv[1:]
    if not args or args[0] not in {"scenes", "todo", "add", "check", "sheet"}:
        raise SystemExit(__doc__)
    if args[0] == "check":
        sys.exit(0 if cmd_check() else 1)
    if len(args) < 2:
        raise SystemExit(__doc__)
    {"scenes": cmd_scenes, "todo": cmd_todo, "add": cmd_add, "sheet": cmd_sheet}[args[0]](*args[1:])
